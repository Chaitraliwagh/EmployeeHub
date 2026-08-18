import { useState } from 'react';
import { FiCopy, FiMail, FiX, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';

const InviteModal = ({ invite, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!invite) return null;

  const link = `${window.location.origin}/register?token=${invite.token}`;

  const copyLink = () => {
    navigator.clipboard.writeText(link)
      .then(() => { setCopied(true); toast.success('Invite link copied.'); setTimeout(() => setCopied(false), 2000); })
      .catch(() => toast.error('Could not copy link — copy it manually.'));
  };

  return (
    <div className="ems-modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ems-modal ems-animate-in" onClick={(e) => e.stopPropagation()}>
        <button className="ems-modal-close" onClick={onClose} aria-label="Close"><FiX /></button>
        <div className="ems-modal-icon ems-modal-icon-brand"><FiMail /></div>
        <h3>Invite sent (simulated)</h3>
        <p className="text-soft" style={{ marginBottom: 16 }}>
          {invite.emailSent
            ? <>An email was just sent to <strong>{invite.employeeName}</strong> ({invite.employeeCode}). </>
            : <>We couldn't email <strong>{invite.employeeName}</strong> automatically — share this link with them yourself. </>}
          It expires on {new Date(invite.expiresAt).toLocaleDateString()}.
        </p>
        <div className="ems-input-icon-wrap" style={{ marginBottom: 16 }}>
          <input className="ems-input" readOnly value={link} onFocus={(e) => e.target.select()} />
        </div>
        <button className="ems-btn ems-btn-primary" onClick={copyLink} style={{ width: '100%' }}>
          {copied ? <><FiCheck /> Copied</> : <><FiCopy /> Copy invite link</>}
        </button>
        {!invite.emailSent && (
          <p className="text-faint" style={{ marginTop: 12, fontSize: '0.78rem' }}>
            Automatic email delivery is set up, but this specific attempt didn't go through (a common cause: the recipient hasn't been verified in your email provider's sandbox mode yet). The link above still works — just send it manually this time.
          </p>
        )}
      </div>
    </div>
  );
};

export default InviteModal;