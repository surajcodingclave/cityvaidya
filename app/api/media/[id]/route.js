import { ObjectId } from 'mongodb';
import { database } from '../../../lib/database';

export async function GET(_request, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const asset = await (await database()).collection('media').findOne({ _id: new ObjectId(id) });
    if (!asset) return new Response(null, { status: 404 });
    return new Response(asset.bytes.value(), { headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
    } });
  } catch {
    return new Response(null, { status: 503 });
  }
}
