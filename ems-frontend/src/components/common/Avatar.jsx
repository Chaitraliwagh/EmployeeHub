import { getInitials, getAvatarColor } from '../../utils/avatarColor';

const SIZES = {
  sm: 30,
  md: 40,
  lg: 64,
};

const Avatar = ({ firstName, lastName, size = 'md', imageUrl }) => {
  const initials = getInitials(firstName, lastName);
  const { bg, fg } = getAvatarColor(`${firstName ?? ''}${lastName ?? ''}`);
  const dimension = SIZES[size] ?? SIZES.md;

  if (imageUrl) {
    return (
      <img
        src={imageUrl.startsWith('http') ? imageUrl : `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${imageUrl}`}
        alt=""
        style={{
          width: dimension,
          height: dimension,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      style={{
        width: dimension,
        height: dimension,
        borderRadius: '50%',
        background: bg,
        color: fg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontFamily: 'var(--font-display)',
        fontSize: dimension * 0.38,
        flexShrink: 0,
        userSelect: 'none',
      }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};

export default Avatar;