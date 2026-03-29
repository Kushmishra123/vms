import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Visitor from '@/models/Visitor';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

async function saveFile(file: File | null): Promise<string> {
  if (!file) return '';
  const buffer = Buffer.from(await file.arrayBuffer());
  const uniqueName = crypto.randomUUID() + '-' + file.name.replace(/\s+/g, '_');
  const uploadDir = join(process.cwd(), 'public', 'uploads');
  
  try {
    await mkdir(uploadDir, { recursive: true });
  } catch (e) {
    // Ignore error if directory already exists
  }

  const filePath = join(uploadDir, uniqueName);
  await writeFile(filePath, buffer);
  return `/uploads/${uniqueName}`;
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    
    const formData = await req.formData();
    
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const purpose = formData.get('purpose') as string;
    const personToMeet = formData.get('personToMeet') as string;
    
    const photo = formData.get('photo') as File | null;
    const idProof = formData.get('idProof') as File | null;
    
    if (!name || !phone || !purpose || !personToMeet || !photo || !idProof) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const photoUrl = await saveFile(photo);
    const idProofUrl = await saveFile(idProof);
    
    const newVisitor = new Visitor({
      name,
      phone,
      email: email || '',
      purpose,
      personToMeet,
      photo: photoUrl,
      idProof: idProofUrl,
    });
    
    await newVisitor.save();
    
    return NextResponse.json({ success: true, visitor: newVisitor }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating visitor:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    // Sort by checking time descending
    const visitors = await Visitor.find({}).sort({ checkInTime: -1 });
    return NextResponse.json({ success: true, visitors }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching visitors:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
