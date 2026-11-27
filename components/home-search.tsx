import {Search} from 'lucide-react';

/** Native GET form keeps home search usable before JavaScript loads. */
export function HomeSearch(){return <form className="hero-search" role="search" aria-label="Explore research" action="/research-papers" method="get"><label className="sr-only" htmlFor="home-search">Search research papers</label><Search size={20} aria-hidden="true"/><input id="home-search" name="q" type="search" placeholder={'Try "water conservation" or an author'}/><button type="submit">Search</button></form>;}
