'use client';
import {useSearchParams} from 'next/navigation';
import DirectoryBrowser from './DirectoryBrowser';
import type {Tool} from '../lib/catalog-utils';
export default function SearchDirectory({tools}:{tools:Tool[]}) {
  const query=(useSearchParams().get('q')??'').slice(0,180);
  return <DirectoryBrowser key={query} tools={tools} initialQuery={query}/>;
}
