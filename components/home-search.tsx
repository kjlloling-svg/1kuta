'use client';
import {Search} from 'lucide-react';
import {useState} from 'react';
import {useReducedMotion} from 'motion/react';
import RotatingText from './motion/RotatingText';

const words=['Title','Author','Keyword'];
const placeholders=['Enter a paper title…',"Enter an author's name…",'Enter a keyword, e.g. study habits'];

/** Native GET form keeps home search usable before JavaScript loads. */
export function HomeSearch(){
 const [index,setIndex]=useState(0),reduced=useReducedMotion();
 return <><div className="hero-rotating-search"><span aria-hidden="true">Search</span><RotatingText texts={words} effect="slide" direction="up" highlight highlightColor="#72E29B" staggerFrom="first" staggerDuration={0.035} rotationInterval={2200} splitLevelClassName="overflow-hidden pb-1" accessiblePrefix="Search by " onNext={setIndex}/></div>
 <form className="hero-search" role="search" aria-label="Explore research" action="/research-papers" method="get"><label className="sr-only" htmlFor="home-search">Search research papers</label><Search size={20} aria-hidden="true"/><input id="home-search" name="q" type="search" placeholder={placeholders[reduced?0:index]}/><button type="submit">Search</button></form></>;
}
