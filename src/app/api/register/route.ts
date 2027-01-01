import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Member from '@/models/Member';
import { campaignYearOf } from '@/lib/campaignYear';
import { generateResultCode } from '@/lib/resultCode';
import { CLOSED_MESSAGES, MAX_UPLOAD_BYTES, PHOTO_TYPES, TEAMS, TOO_LARGE_MESSAGE, registrationState } from '@/lib/registration';

export const dynamic = 'force-dynamic';

export async function GET() {
    return NextResponse.json({ state: registrationState() });
}
import mongoose from 'mongoose';
import { GridFSBucket } from 'mongodb';
import { Readable } from 'stream';

export async function POST(req: NextRequest) {
    try {
        const state = registrationState();
        if (state !== 'open') {
            return NextResponse.json({ error: CLOSED_MESSAGES[state] }, { status: 403 });
        }

        await dbConnect();
        const db = mongoose.connection.db;
        if (!db) {
            throw new Error('Database connection not established');
        }

        const formData = await req.formData();

        // Extract fields
        const fullNameArabic = formData.get('fullNameArabic') as string;
        const fullNameFrench = formData.get('fullNameFrench') as string;
        const cni = formData.get('cni') as string;
        const phone = formData.get('phone') as string;
        const birthDate = formData.get('birthDate') as string;
        const email = formData.get('email') as string;
        const address = formData.get('address') as string;
        const city = formData.get('city') as string;
        const educationLevel = formData.get('educationLevel') as string;
        const specialization = formData.get('specialization') as string;
        const employed = formData.get('employed') === 'true';
        const sector = formData.get('sector') as string;

        // Validations
        if (!fullNameArabic || !fullNameFrench || !cni || !phone || !birthDate || !email || !address || !city || !educationLevel || !specialization) {
            return NextResponse.json(
                { error: 'جميع الحقول التي تحمل علامة (*) مطلوبة' },
                { status: 400 }
            );
        }

        if (employed && !sector) {
            return NextResponse.json(
                { error: 'يرجى تحديد القطاع (الخاص أو العام)' },
                { status: 400 }
            );
        }

        const team = formData.get('team') as string;
        if (!TEAMS.includes(team)) {
            return NextResponse.json({ error: 'يرجى اختيار الفريق البحثي' }, { status: 400 });
        }
        if (formData.get('commitment') !== 'true') {
            return NextResponse.json({ error: 'يجب الموافقة على الالتزام' }, { status: 400 });
        }

        // Check if CNI already exists
        // An archived candidate may register again
        const existingMember = await Member.findOne({ cni: cni.trim().toUpperCase() });
        if (existingMember && !existingMember.archived) {
            return NextResponse.json(
                { error: 'رقم بطاقة التعريف الوطنية مسجل مسبقاً' },
                { status: 400 }
            );
        }

        // Handle File Uploads via GridFS
        const photoFile = formData.get('photo') as File;
        const cinPdfFile = formData.get('cinPdf') as File;

        if (!photoFile || photoFile.size === 0 || photoFile.name === 'undefined') {
            return NextResponse.json(
                { error: 'يرجى تحميل الصورة الشخصية' },
                { status: 400 }
            );
        }

        if (!cinPdfFile || cinPdfFile.size === 0 || cinPdfFile.name === 'undefined') {
            return NextResponse.json(
                { error: 'يرجى تحميل نسخة البطاقة الوطنية (PDF)' },
                { status: 400 }
            );
        }

        const requestLetterFile = formData.get('requestLetter') as File;
        const cvFile = formData.get('cv') as File;
        const diplomaFile = formData.get('diploma') as File;

        if (!requestLetterFile || requestLetterFile.size === 0) {
            return NextResponse.json({ error: 'يرجى تحميل طلب الانتساب (PDF)' }, { status: 400 });
        }
        if (!cvFile || cvFile.size === 0) {
            return NextResponse.json({ error: 'يرجى تحميل السيرة الذاتية (PDF)' }, { status: 400 });
        }

        if (!diplomaFile || diplomaFile.size === 0) {
            return NextResponse.json({ error: 'يرجى تحميل الدبلوم أو شهادة متابعة الدراسة (PDF)' }, { status: 400 });
        }

        // The stored type decides how the browser opens the file, so only accept known ones
        if (!PHOTO_TYPES[photoFile.type]) {
            return NextResponse.json({ error: 'الصورة يجب أن تكون بصيغة JPG أو PNG' }, { status: 400 });
        }
        if ([cinPdfFile, requestLetterFile, cvFile, diplomaFile].some((file) => file.type !== 'application/pdf')) {
            return NextResponse.json({ error: 'الوثائق يجب أن تكون بصيغة PDF' }, { status: 400 });
        }
        if ([photoFile, cinPdfFile, requestLetterFile, cvFile, diplomaFile].reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) {
            return NextResponse.json({ error: TOO_LARGE_MESSAGE }, { status: 413 });
        }

        const bucket = new GridFSBucket(db, {
            bucketName: 'uploads'
        });

        const uploadToGridFS = async (file: File, prefix: string) => {
            const buffer = Buffer.from(await file.arrayBuffer());
            const extension = PHOTO_TYPES[file.type] || '.pdf';
            const safeCni = cni.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
            const filename = `${prefix}_${safeCni}_${Date.now()}${extension}`;

            return new Promise<string>((resolve, reject) => {
                const uploadStream = bucket.openUploadStream(filename, {
                    metadata: {
                        contentType: file.type
                    }
                });

                const readableStream = Readable.from(buffer);
                readableStream.pipe(uploadStream)
                    .on('error', reject)
                    .on('finish', () => {
                        resolve(uploadStream.id.toString());
                    });
            });
        };

        const photoFileId = await uploadToGridFS(photoFile, 'photo');
        const cinPdfFileId = await uploadToGridFS(cinPdfFile, 'cin');

        const requestLetterFileId = await uploadToGridFS(requestLetterFile, 'request');
        const cvFileId = await uploadToGridFS(cvFile, 'cv');
        const diplomaFileId = await uploadToGridFS(diplomaFile, 'diploma');

        const resultCode = generateResultCode();
        const application = {
            resultCode,
            team,
            requestLetterUrl: `/api/files/${requestLetterFileId}`,
            cvUrl: `/api/files/${cvFileId}`,
            diplomaUrl: `/api/files/${diplomaFileId}`,
            commitmentAcceptedAt: new Date(),
            year: campaignYearOf(new Date()),
            fullNameArabic,
            fullNameFrench,
            cni: cni.trim().toUpperCase(),
            phone,
            email,
            birthDate: new Date(birthDate),
            address,
            city,
            educationLevel,
            specialization,
            employed,
            sector,
            photoUrl: `/api/files/${photoFileId}`,
            cinPdfUrl: `/api/files/${cinPdfFileId}`
        };

        if (existingMember) {
            // Keep the earlier application, then replace it with the new one
            const previous = existingMember.toObject();
            delete previous._id;
            delete previous.__v;

            const renewed = await Member.findOneAndUpdate(
                { _id: existingMember._id, archived: true },
                {
                    $push: { history: previous },
                    $set: { ...application, status: 'pending', archived: false, createdAt: new Date() },
                },
                { runValidators: true }
            );
            if (!renewed) {
                return NextResponse.json(
                    { error: 'رقم بطاقة التعريف الوطنية مسجل مسبقاً' },
                    { status: 400 }
                );
            }
        } else {
            await Member.create(application);
        }

        return NextResponse.json(
            { message: 'تم تسجيل طلبك بنجاح', resultCode },
            { status: 201 }
        );
    } catch (err: unknown) {
        console.error('Registration Error:', err);
        if (err instanceof Error) {
            const error = err as unknown as Record<string, unknown>;
            if (error.name === 'ValidationError') {
                return NextResponse.json({ error: 'الرجاء التأكد من صحة البيانات المدخلة' }, { status: 400 });
            }
            if (error.code === 11000) {
                return NextResponse.json({ error: 'رقم بطاقة التعريف الوطنية مسجل مسبقاً' }, { status: 400 });
            }
        }
        return NextResponse.json(
            { error: 'حدث خطأ أثناء التسجيل، يرجى المحاولة لاحقاً' },
            { status: 500 }
        );
    }
}
