"use client";
import { useEffect, useRef, useState } from "react";
import { ShotCounter } from "@/components/shot-counter";
export default function Photos() {
  const urls = useRef<string[]>([]);
  const [shots,setShots] = useState<string[]>([]);
  useEffect(() => () => { urls.current.forEach(URL.revokeObjectURL); urls.current = []; }, []);
  function sample() {
    setShots(prev => prev.length >= 5 ? prev : [...prev, "/images/botanical.svg#sample-"+(prev.length+1)]);
  }
  return <main className="mx-auto max-w-3xl p-8 text-[#30391f]">
    <h1 className="text-4xl">Photo booth</h1>
    <p className="my-4">Try a sample photo or open an image from your device. Files stay in this tab and are never uploaded.</p>
    <div className="flex flex-wrap gap-4 rounded-xl bg-[#4f5a2f] p-4 text-white">
      <ShotCounter remaining={5-shots.length} total={5}/>
      <button disabled={shots.length>=5} className="rounded-xl bg-white px-3 py-1 text-[#30391f] disabled:opacity-60" onClick={sample}>Add sample photo</button>
      <label className="px-2 py-1">Choose a local image<input className="mt-1 block max-w-full text-sm" disabled={shots.length>=5} type="file" accept="image/*" onChange={e=>{
        const file=e.currentTarget.files?.[0]; e.currentTarget.value="";
        if(!file || !file.type.startsWith("image/") || shots.length>=5) return;
        const url=URL.createObjectURL(file); urls.current.push(url); setShots(p=>[...p,url]);
      }}/></label>
      <button onClick={()=>{urls.current.forEach(URL.revokeObjectURL); urls.current=[]; setShots([]);}}>Clear photos</button>
    </div>
    <div aria-live="polite" className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">{shots.map((url,i)=><img key={i} alt={"Demo photo "+(i+1)} className="aspect-square rounded-lg border border-[#c8c5a8] bg-[#fbf7f0] object-contain" src={url}/>)}</div>
  </main>;
}
