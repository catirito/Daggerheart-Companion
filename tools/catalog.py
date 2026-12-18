"""Generate private data from the two supplied books and official guide sheets."""
import json, os, re, subprocess, unicodedata
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

out=Path('app/local')
out.mkdir(exist_ok=True)
root=Path(os.getenv('MANUALES','Manuales'))
books=[next(root.glob('Daggerheart_'+prefix+'*.pdf')) for prefix in ('Core','HF')]
guides=[Path('.sources/'+name+'.pdf') for name in ('core','hf')]
data={key:{} for key in ['classes','sub','ancestry','community','cards','transform']}

def extract(file,page,x,y,w,h):
    cmd=['pdftotext','-f',page,'-l',page,'-r',72,'-x',x,'-y',y,'-W',w,'-H',h,file,'-']
    raw=subprocess.check_output(list(map(str,cmd))).decode()
    return ' '.join(unicodedata.normalize('NFKC',raw).split())

def card(job):
    page,i,kind,name,domain=job
    book=books[int(page<300)]
    x,y=36+i%3*180,18+i//3*252
    text=extract(book,page,x,y,180,252)
    img=out/f'{page}-{i}.jpg'
    if not img.exists():
        cmd=['pdftoppm','-singlefile','-jpeg','-r',288,'-f',page,'-l',page,'-x',x*4,'-y',y*4,'-W',720,'-H',1008,book,img.with_suffix('')]
        subprocess.run(list(map(str,cmd)),check=True)
    obj=dict(text=text,img='local/'+img.name)
    if kind=='cards':obj['domain']=domain
    if kind=='sub':
        match=re.search(r'SPELLCAST TRAIT: (\w+)',text)
        obj['spell']=match[1].title() if match else ''
    if kind=='ancestry':
        desc,first,second=re.split(r'(?<=\.) (?=[A-Z][^.:]{1,35}:)',text,maxsplit=2)
        obj.update(desc=desc,features=[first,second])
    data[kind][name]=obj

jobs=[]
def batch(p,kind,names,offset=0):
    for i,name in enumerate(names.split('|')):
        jobs.append((p,i+offset,kind,name,None))
batch(396,'ancestry','Clank|Drakona|Dwarf|Elf|Faerie|Faun|Firbolg|Fungril|Galapa')
batch(397,'ancestry','Giant|Goblin|Halfling|Human|Infernis|Katari|Orc|Ribbet|Simiah')
batch(203,'ancestry','Aetheris|Earthkin|Emberkin|Skykin|Tidekin|Gnome')
batch(395,'community','Highborne|Loreborne|Orderborne|Ridgeborne|Seaborne|Slyborne|Underborne|Wanderborne|Wildborne')
batch(203,'community','Duneborne|Freeborne|Frostborne',6)
batch(204,'transform','Demigod|Ghost|Reanimated|Shapeshifter|Vampire|Werewolf',3)
batch(204,'community','Hearthborne|Reborne|Warborne')
domains='Arcana Blade Bone Codex Grace Midnight Sage Splendor Valor Dread'.split()
names='Rune Ward|Unleash Chaos|Wall Walk|Get Back Up|Not Good Enough|Whirlwind|Deft Maneuvers|I See It Coming|Untouchable|Book of Ava|Book of Illiat|Book of Tyfar|Deft Deceiver|Enrapture|Inspirational Words|Pick and Pull|Rain of Blades|Uncanny Disguise|Gifted Tracker|Nature’s Tongue|Vicious Entangle|Bolt Beacon|Mending Touch|Reassurance|Bare Bones|Forceful Push|I Am Your Shield|Blighting Strike|Umbral Veil|Voice of Dread'
for i,n in enumerate(names.split('|')):
    jobs.append(([368,369,370,198][i//9],i%9,'cards',n,domains[i//3]))
subs='Troubadour|Wordsmith|Warden of the Elements|Warden of Renewal|Stalwart|Vengeance|Beastbound|Wayfinder|Nightwalker|Syndicate|Divine Wielder|Winged Sentinel|Elemental Origin|Primal Origin|Call of the Brave|Call of the Slayer|School of Knowledge|School of War|Executioners Guild|Poisoners Guild|Juggernaut|Martial Artist|Pact of the Endless|Pact of the Wrathful|Hedge|Moon'.split('|')
for i,name in enumerate(subs):
    j=i if i<18 else 3*(i-17)
    jobs.append(((389 if i<18 else 200)+j//9,j%9,'sub',name,None))
with ThreadPoolExecutor(4) as pool:list(pool.map(card,jobs))
for i,name in enumerate('Bard Druid Guardian Ranger Rogue Seraph Sorcerer Warrior Wizard Assassin Brawler Warlock Witch'.split()):
    guide=guides[int(i>=9)]
    page=[2,6,8,11,13,15,17,19,21,2,5,7,9][i]
    rec=extract(guide,page,10,64,204,167)
    traits=[int(v.replace('−','-')) for v in re.findall(r'([+−-]?\d) (?:Agility|Strength|Finesse|Instinct|Presence|Knowledge)',rec)]
    inventory=extract(guide,page,212,69,178,155).split('EITHER:')[-1].split(' THEN DECIDE')[0].strip().split(' OR ')
    features=extract(guide,[1,3,7,9,12,14,16,18,20,1,3,6,8][i],0,295,280,484)
    features=re.sub('experience gold HANDFULS BAGS (CHEST )?class feature','\n',features).replace(' CHEST','')
    questions=[extract(guide,page,x,230,285,220).split('own questions.')[-1].split('Then work')[0].strip() for x in (14,310)]
    ev,hp=[(10,5),(10,6),(9,7),(12,6),(12,6),(9,7),(10,6),(11,6),(11,5),(12,5),(10,6),(11,5),(10,6)][i]
    pair=['Grace Codex','Sage Arcana','Valor Blade','Bone Sage','Midnight Grace','Splendor Valor','Arcana Midnight','Blade Bone','Codex Splendor','Blade Midnight','Valor Bone','Dread Grace','Sage Dread'][i]
    gear=['Rapier|Small Dagger|Gambeson','Shortstaff|Round Shield|Leather','Battleaxe||Chainmail','Shortbow||Leather','Dagger|Small Dagger|Gambeson','Hallowed Axe|Round Shield|Chainmail','Dualstaff||Gambeson','Longsword||Chainmail','Greatstaff||Leather','Katana||Brigandine','Brawler’s Strike||Brigandine','Scimitar|Fighting Cloak|Mage Robes','Casting Dagger|Rune Shield|Mage Robes'][i].split('|')
    data['classes'][name]=dict(ev=ev,hp=hp,domains=pair.split(),sub=subs[i*2:i*2+2],traits=traits,items=inventory,gear=gear,text=features,questions=questions,img=data['sub'][subs[i*2]]['img'],intro=extract(guide,page,159,0,440,64))
(out/'data.json').write_text(json.dumps(data,ensure_ascii=False,sort_keys=True))
