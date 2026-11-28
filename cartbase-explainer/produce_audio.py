"""Generate Chinese narration, exact boundary-based captions and scene timings."""
import asyncio, json, subprocess, pathlib
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'
ASSETS.mkdir(exist_ok=True)
STORY = json.loads((ROOT / 'story.json').read_text(encoding='utf-8'))

async def generate(i, scene, sem):
    async with sem:
        path = ASSETS / f'voice-{i:02}.mp3'
        metadata = ASSETS / f'voice-{i:02}.json'
        if path.exists() and metadata.exists():
            return
        words = []
        communicate = edge_tts.Communicate(scene['narration'], 'zh-CN-XiaoxiaoNeural', rate='+12%', boundary='WordBoundary')
        with path.open('wb') as out:
            async for chunk in communicate.stream():
                if chunk['type'] == 'audio':
                    out.write(chunk['data'])
                elif chunk['type'] == 'WordBoundary':
                    words.append({'start':chunk['offset']/1e7,'end':(chunk['offset']+chunk['duration'])/1e7,'text':chunk['text']})
        metadata.write_text(json.dumps(words, ensure_ascii=False), encoding='utf-8')
        print(f'Voice {i+1}/{len(STORY)} ready', flush=True)

async def main():
    sem=asyncio.Semaphore(3)
    await asyncio.gather(*(generate(i,s,sem) for i,s in enumerate(STORY)))
    durations=[]
    for i in range(len(STORY)):
        result=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(ASSETS/f'voice-{i:02}.mp3')])
        durations.append(float(json.loads(result)['format']['duration']))
    # Keep the detailed film below five minutes, including breathing room.
    factor=max(1,(sum(durations))/(289-len(STORY)*.65))
    cursor=0
    all_captions=[]
    for i,(s,d) in enumerate(zip(STORY,durations)):
        wav=ASSETS/f'narration-{i:02}.wav'
        subprocess.run(['ffmpeg','-y','-v','error','-i',str(ASSETS/f'voice-{i:02}.mp3'),'-af',f'atempo={factor},loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-ac','1',str(wav)],check=True)
        data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(wav)]))
        duration=float(data['format']['duration'])
        s.update(start=round(cursor,3),duration=round(duration+.65,3),audio=f'assets/narration-{i:02}.wav')
        words=json.loads((ASSETS/f'voice-{i:02}.json').read_text(encoding='utf-8'))
        # Restore punctuation from the authored narration, then split on clauses.
        original=s['narration']; pos=0
        for word in words:
            found=original.find(word['text'],pos)
            if found<0:
                continue
            pos=found+len(word['text'])
            while pos<len(original) and original[pos] in '，。？！；：、':
                word['text']+=original[pos];pos+=1
        clauses=[];clause=[]
        for word in words:
            clause.append(word)
            if word['text'][-1:] in '，。？！；' or len(''.join(w['text'] for w in clause))>=27:
                clauses.append(clause);clause=[]
        if clause:clauses.append(clause)
        groups=[]
        group=[]
        for clause in clauses:
            if group and len(''.join(w['text'] for w in group+clause))>30:
                groups.append(group);group=[]
            group.extend(clause)
        if group:groups.append(group)
        if len(groups)>1 and len(''.join(w['text'] for w in groups[-1]))<8:
            groups[-2].extend(groups.pop())
        for group in groups:
            all_captions.append({'start':round(cursor+.2+group[0]['start']/factor,3),'end':round(min(cursor+duration+.3,cursor+.2+group[-1]['end']/factor+.12),3),'text':''.join(w['text'] for w in group)})
        cursor+=duration+.65
    for i,c in enumerate(all_captions[:-1]):
        c['end']=round(min(c['end'],all_captions[i+1]['start']-.015),3)
    (ROOT/'timeline.json').write_text(json.dumps({'duration':round(cursor,3),'scenes':STORY,'captions':all_captions},ensure_ascii=False,indent=2),encoding='utf-8')
    def stamp(t):
        ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
    (ROOT/'captions.zh-CN.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{c['text']}" for i,c in enumerate(all_captions))+'\n',encoding='utf-8')
    (ROOT/'讲解稿.txt').write_text('\n\n'.join(f"{s['chapter']}\n{s['narration']}" for s in STORY),encoding='utf-8')
    print(f'Duration: {cursor:.2f}s; speech adjustment: {factor:.3f}; captions: {len(all_captions)}',flush=True)

asyncio.run(main())
