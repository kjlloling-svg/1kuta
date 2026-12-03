'use client';
import {useEffect,useState} from 'react';
import ProfileCard from './profile-card/ProfileCard';

type Theme='dark'|'light';
// The site's theme: the stored choice on <html data-theme>, otherwise the system setting.
function siteTheme():Theme{
 const chosen=document.documentElement.dataset.theme;
 if(chosen==='dark'||chosen==='light')return chosen;
 return window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
}
/** A project researcher's React Bits ProfileCard, following KUTA's light and dark modes. */
export function ResearcherProfileCard({name,title,image}:{name:string;title:string;image:string}){
 const [theme,setTheme]=useState<Theme>('dark');
 useEffect(()=>{
  const update=()=>setTheme(siteTheme());
  update();
  const observer=new MutationObserver(update);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const media=window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change',update);
  return()=>{observer.disconnect();media.removeEventListener('change',update);};
 },[]);
 // Portrait file names contain spaces, so each path segment is encoded.
 const avatarUrl=image.split('/').map(encodeURIComponent).join('/');
 return <ProfileCard name={name} title={title} avatarUrl={avatarUrl} showUserInfo={false} theme={theme} backdropColor="#0e5412" className="researcher-profile-card"/>;
}
