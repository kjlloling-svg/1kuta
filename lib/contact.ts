export function contactEmail() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  if (!email || !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
    throw new Error('Set NEXT_PUBLIC_CONTACT_EMAIL to the owner-approved contact address.');
  }
  return email;
}

export const contactTopics = [
  {id: 'correction', heading: 'Fix a record', sentence: 'Wrong title, author, year, program, or keyword.', button: 'Email a correction', subject: 'KUTA record correction', body: 'Paper title:\nPaper link:\nWhat is wrong:\nCorrect information:\nYour name and role (author, adviser, student):'},
  {id: 'add', heading: 'Add research', sentence: 'Authors and advisers can ask to add a verified paper.', button: 'Email about adding research', subject: 'KUTA add research', body: 'Paper title:\nAuthors:\nProgram and year:\nAdviser:\nYour name and role:'},
  {id: 'account', heading: 'Account and sign-in', sentence: 'Problems signing in with your SLSU email address.', button: 'Email about my account', subject: 'KUTA account help', body: 'Your SLSU email address:\nWhat happened:\nDevice and browser:\n\nDo not include your password or verification code.'},
  {id: 'feedback', heading: 'Questions and feedback', sentence: 'Anything else about the archive.', button: 'Send feedback', subject: 'KUTA feedback', body: 'Your message:'},
] as const;

export function contactMailto(subject: string, body: string) {
  return `mailto:${contactEmail()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Opens a draft in Gmail; sending remains an explicit action in the visitor's account. */
export function contactGmail(subject: string, body: string) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail())}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function recordCorrectionBody(title: string, url: string) {
  return `Paper title: ${title}\nPaper link: ${url}\nWhat is wrong:\nCorrect information:\nYour name and role (author, adviser, student):`;
}

export function recordCorrectionMailto(title: string, url: string) {
  return contactMailto(contactTopics[0].subject, recordCorrectionBody(title, url));
}

export function recordCorrectionGmail(title: string, url: string) {
  return contactGmail(contactTopics[0].subject, recordCorrectionBody(title, url));
}
