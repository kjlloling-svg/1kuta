import Image from 'next/image';

/** CSS follows the pre-paint theme script and the system preference without waiting for hydration. */
export function KutaLogo({className='',priority=false,alt='KUTA'}:{className?:string;priority?:boolean;alt?:string}) {
  const resolution = priority ? '@2x' : '';
  return <span className={`kuta-logo ${className}`}>
    <Image className="kuta-logo-original" src={`/brand/kuta-full${resolution}.webp`} alt={alt} width={320} height={362} preload={priority} loading={priority?'eager':undefined}/>
    <Image className="kuta-logo-light" src={`/brand/kuta-full-light${resolution}.webp`} alt={alt} width={320} height={362} preload={priority} loading={priority?'eager':undefined}/>
  </span>;
}
