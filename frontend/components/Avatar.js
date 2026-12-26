export default function Avatar({ user, size, src = user.avatar_url }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.5 }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        user.username.charAt(0).toUpperCase()
      )}
    </span>
  );
}
