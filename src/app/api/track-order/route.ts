// src/app/api/track-order/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { order_number, phone } = await req.json();

    if (!order_number || !phone) {
      return NextResponse.json({ error: 'Order number and phone are required' }, { status: 400 });
    }

    const cleanOrderNumber = order_number.trim().toUpperCase();
    const isTemp = cleanOrderNumber.startsWith('DSY-TEMP-');
    let order: any = null;
    let error: any = null;

    if (isTemp) {
      const { data, error: tempError } = await supabase
        .from('temp_orders')
        .select('*')
        .eq('temp_order_number', cleanOrderNumber)
        .single();
      order = data;
      error = tempError;
    } else {
      const { data, error: orderError } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('order_number', cleanOrderNumber)
        .single();
      order = data;
      error = orderError;
    }

    if (error || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Verify phone matches shipping address
    const shippingPhone = (order.shipping_address?.phone || '').replace(/\D/g, '').slice(-10);
    const inputPhone = phone.replace(/\D/g, '').slice(-10);

    if (shippingPhone !== inputPhone) {
      return NextResponse.json({ error: 'Phone number does not match order records' }, { status: 404 });
    }

    return NextResponse.json({ order, isTemp });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
