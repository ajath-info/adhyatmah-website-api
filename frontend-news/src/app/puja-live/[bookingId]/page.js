'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import http from '@/services/http';

export default function PujaLivePage() {
  const { bookingId } = useParams();
  const frame = useRef(null);
  const [meeting, setMeeting] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [left, setLeft] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [siteOpened, setSiteOpened] = useState(false);

  useEffect(() => {
    http
      .get(`/bookings/${bookingId}/zoom-signature`)
      .then(({ data }) => setMeeting(data.payload))
      .catch((e) => setError(e.response?.data?.message || 'Could not open the meeting. Please try again.'));
  }, [bookingId]);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'ready') setReady(true);
      if (event.data?.type === 'left') setLeft(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (ready && meeting) {
      frame.current.contentWindow.postMessage({ type: 'join', meeting }, window.location.origin);
    }
  }, [ready, meeting]);

  useEffect(() => {
    if (left && meeting) window.location.replace(meeting.backUrl);
  }, [left, meeting]);

  if (error) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <p>{error}</p>
        <button type="button" onClick={() => window.history.back()}>
          Go back
        </button>
      </div>
    );
  }

  // iframe tabhi banao jab data aa jaye, warna refresh par uska 'ready' message kho jata hai
  if (!meeting) {
    return <p style={{ padding: 32, textAlign: 'center' }}>Loading meeting...</p>;
  }

  const toggleSite = () => {
    setSiteOpened(true);
    setBrowsing((value) => !value);
  };

  // Website dekhte waqt meeting band nahi hoti, bas kone mein chhoti ho jati hai
  const meetingStyle = browsing
    ? { position: 'absolute', right: 12, bottom: 12, width: 'min(360px, 70vw)', height: 240, border: '2px solid #fb8c00', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.35)', background: '#000', zIndex: 2 }
    : { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, background: '#000' };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2147483647, display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '8px 12px', background: '#fb8c00', color: '#fff' }}>
        <strong>Adhyatmah Online Puja</strong>
        <button type="button" onClick={toggleSite} style={{ border: 0, borderRadius: 6, padding: '6px 14px', background: '#fff', color: '#c2410c', fontWeight: 700, cursor: 'pointer' }}>
          {browsing ? 'Back to meeting' : 'Browse website'}
        </button>
      </div>

      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        {siteOpened && (
          <iframe src="/" title="Adhyatmah website" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, display: browsing ? 'block' : 'none' }} />
        )}
        <iframe
          ref={frame}
          src="/zoom-meeting.html"
          title="Online puja meeting"
          allow="camera; microphone; fullscreen; display-capture; autoplay"
          style={meetingStyle}
        />
      </div>
    </div>
  );
}