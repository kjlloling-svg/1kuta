'use client';

import {useEffect, useRef, useState} from 'react';
import {Copy, Check} from 'lucide-react';
import {copyCitation} from '@/lib/clipboard.mjs';

export function CopyContactAddress({email}: {email: string}) {
  const [notice, setNotice] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function copy() {
    if (timer.current) clearTimeout(timer.current);
    const copied = await copyCitation(email, null, null);
    setNotice(copied ? 'Copied' : 'Select the address and copy it manually.');
    if (copied) timer.current = setTimeout(() => setNotice(''), 2000);
  }
  return <div className="contact-copy">
    <div><p>No mail app? Write to</p><span className="contact-address">{email}</span></div>
    <button type="button" className="contact-action" onClick={() => void copy()}>{notice === 'Copied' ? <Check size={18} aria-hidden="true"/> : <Copy size={18} aria-hidden="true"/>}Copy address</button>
    <span className="contact-copy-status" aria-live="polite" aria-atomic="true">{notice}</span>
  </div>;
}
