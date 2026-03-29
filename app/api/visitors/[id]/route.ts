import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Visitor from '@/models/Visitor';

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const { id } = params;
    
    await connectToDatabase();
    
    const body = await req.json();
    const { status } = body;
    
    if (status === 'OUT') {
      const updatedVisitor = await Visitor.findByIdAndUpdate(
        id,
        { 
          status: 'OUT',
          checkOutTime: new Date()
        },
        { new: true }
      );
      
      if (!updatedVisitor) {
        return NextResponse.json({ error: 'Visitor not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, visitor: updatedVisitor }, { status: 200 });
    }
    
    return NextResponse.json({ error: 'Invalid update operation' }, { status: 400 });
  } catch (error: any) {
    console.error('Error updating visitor:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
