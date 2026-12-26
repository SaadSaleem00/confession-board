import { randomUUID } from 'node:crypto';
import { HttpError, rateLimit, route } from '../../../../lib/server/http';
import { db, getUserId } from '../../../../lib/server/supabase';

const MAX_BYTES = 2 * 1024 * 1024;

// The browser's claimed file type is easy to fake, so check the real bytes.
function detectImage(bytes) {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return { ext: 'jpg', type: 'image/jpeg' };
  }
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: 'png', type: 'image/png' };
  }
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
    return { ext: 'webp', type: 'image/webp' };
  }
  return null;
}

export const POST = route(async (request) => {
  const userId = await getUserId();
  if (!userId) throw new HttpError(401, 'Please log in first');
  await rateLimit(request, 'avatar', 10, 60 * 60);

  const form = await request.formData().catch(() => null);
  const file = form?.get('avatar');
  if (!(file instanceof File)) throw new HttpError(400, 'No file uploaded');
  if (file.size > MAX_BYTES) throw new HttpError(400, 'File too large (max 2MB)');

  const bytes = Buffer.from(await file.arrayBuffer());
  const image = detectImage(bytes);
  if (!image) throw new HttpError(400, 'Only JPG, PNG, and WebP images are allowed');

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('avatar_url')
    .eq('id', userId)
    .single();
  if (profileError) throw profileError;

  const bucket = db.storage.from('profile-pictures');
  const name = `${randomUUID()}.${image.ext}`;
  const { error: uploadError } = await bucket.upload(name, bytes, { contentType: image.type });
  if (uploadError) throw uploadError;

  const avatarUrl = bucket.getPublicUrl(name).data.publicUrl;
  const { error: updateError } = await db
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId);
  if (updateError) {
    await bucket.remove([name]);
    throw updateError;
  }

  // Remove the replaced picture so old ones don't use up storage.
  if (profile.avatar_url) await bucket.remove([profile.avatar_url.split('/').pop()]);

  return Response.json({ avatar_url: avatarUrl });
});
