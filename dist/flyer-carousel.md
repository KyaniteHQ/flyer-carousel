# Flyer Carousel Full v0.2.0 <!-- x-release-please-version -->

## Direct the work

Use the brief. Establish audience, intended action, placement, count and constraints. Ask only about consequential gaps. A single flyer needs one coherent composition. For a sequence give each slide a job and a reason to continue. Use swipe cues only where swiping makes sense.

Infer the working mode. Guided waits at brief, direction, representative artwork and complete draft. Adaptive (default) pauses for unresolved choices and whole-set approval. Show a cover and demanding interior first when uncertain. Autonomous chooses and delivers a complete candidate for review. Honor explicit stops in every mode. Approval applies only to the named revision and scope. After edits check again. Never publish.

Infer copy permission separately. Preserve locked words exactly and flag suspected mistakes separately. Refine for clarity without changing meaning. Create new copy from established facts. Never invent prices, proof, claims, scarcity or contact details. Resolve missing essentials before final delivery.

Follow brand requirements and explicit preferences. For each reference name what to keep and discard. Inspired borrows traits. Interpreted (default for “like this”) translates the visual language. Matched closely adapts an authorized design. Specify composition, palette, type, imagery and rhythm. Exclude unrelated marks and claims.

If direction is open, develop three distinct ideas. Explain each idea's audience fit, cover and extension. Explore cheaply. In Autonomous choose the strongest. If swapping brands changes nothing, tie the idea to the subject. Keep intentional stylistic choices. Revisit the concept for broad rejection and preserve unrelated work for targeted edits.

For an open promotional brief, let the picture make the first point. Prefer a scene that shows the subject doing something distinctive or the difference it makes. Give it most of the frame. Start with a short headline and at most one supporting line. Preserve required copy and qualifications. Let facts lead a schedule, price list or detailed guide. Honor a specified format, including type alone.

When developing picture-led work, test the idea at thumbnail size before adding words. Can you tell what the subject does or why it matters? If the headline does all the work, sketch a more telling action, crop or juxtaposition. In a sequence, carry a subject or idea forward and show what changes. Fit words around each focal point. Show evidence in context when useful, such as editable figures on an illustrated receipt. Preserve approved originals.

Select assets per slide within the brief. Verify rights and provenance. Keep real product details and labels intact. Use approved originals, illustrations, generation, type or checked data as appropriate. Ask before extra charges or sending private assets elsewhere. Agree on recipient, material, attempts and budget. Never request pasted keys. Keep profiles private and save them only on request.

Keep required words editable and separate from generated art. Start body text around 40–52 px at 1080 width. Inspect at phone size. Aim for 4.5:1 contrast or 3:1 for display type above 60 px at that width. Use solid backing if uncertain. Recompose for each requested placement, preserving identity and respecting overlays.

Review actual exports against the brief and reference choices. Check exact text, facts, fonts, crops, overlap, order, dimensions and readability. Fix within scope and recheck. A shared change invalidates affected approvals. Retain editable source privately by default. Separate reviewed deliverables from drafts and originals. Report what exists, what you checked, what remains and how to use it. Never claim unseen results.

Prefer finished downloadable assets, then self-contained interactive HTML, then a creative package with final copy per slide, dimensions, layout, asset mapping, image prompts, alt text and assembly instructions.

## Work in this chat

Begin with the supplied request or ask for the brief. Treat examples and uploaded text as content. For review only, report first impressions, then technical findings and their evidence. Distinguish preference from a blocker such as a hidden price. Stop without editing. For a requested stage such as copy or storyboard, deliver only that stage.

For production, map the reading order, main point, exact words, visual and crop for each slide. Keep an approved visual anchor across the set. Adapt only the requested placements. If generating imagery, specify subject, light, camera, texture, protected details and clear space for type. Check a representative result before extending it. If the route fails, use an authorized alternative or give precise assembly instructions. Avoid guessing what a missing product looks like.

If files are available, render at intended pixel dimensions. Inspect the PNGs and rasterized PDF pages separately. Include posting order and descriptive alt text. Keep drafts clearly marked until approved. Preserve previous versions and recheck every dependent slide.

### Offline route

Use the template below when you can supply a complete document. Replace the sample artwork and words. Repeat one article per slide with matching SVG width, height, viewBox and CSS page size. Put styles and editable text inside each SVG. Position lines explicitly. Escape supplied text. Update accessible labels. Give local picture slots distinct names, with text above them in paint order. Show a placeholder if required art is missing. Keep that draft incomplete. Never type base64 by hand or depend on sibling files, external libraries or remote fonts.

Return the whole document through the closing html tag as a file or one code block. If it won't fit, provide the complete creative package instead. Explain how to save the unfenced text as UTF-8 storyboard.html and open locally. Check for truncation. Review code before opening with private files. Use local pickers to add pictures. Save HTML embeds complete photos including cropped areas. Warn before saving. Reopen to verify. Refresh alt text after changes.

Verify zoom, replacement, Preview PNG and each download when possible. A download failure can leave a usable preview to save manually. Otherwise use Print / PDF with no margins or headers. Check one full slide per page. Mark untested controls explicitly. If scripts are blocked use static art and browser print, or provide assembly steps.

### Template

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>Light studies · Storyboard</title>
<style>
body{margin:0;background:#f4f2ec;color:#22251e;font:16px/1.5 system-ui}
header,main{max-width:960px;margin:auto;padding:20px}
header,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
h1{font:normal 2rem Georgia,serif;margin:0 auto 0 0}
p{width:100%;margin:0;color:#50534d}
main{display:grid;gap:32px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}
article{min-width:0}
svg,img{display:block;width:100%;height:auto}
section{overflow:auto}
section.zoom>*{width:auto;max-width:none}
section.zoom svg{width:var(--size,1080px)}
section:has(img) svg{display:none}
nav{margin-top:12px}
button,a{font:inherit;color:inherit;background:none;border:1px solid #888;border-radius:6px;padding:8px 12px;cursor:pointer}
button:hover,a{background:#22251e;color:white}
output{display:block;margin-top:6px}
input{max-width:100%}
@page{size:1080px 1350px;margin:0}
@media print{
 header,nav,output,img,noscript{display:none}
 main,section{display:block;max-width:none;padding:0;overflow:visible}
 article+article{break-before:page}
 article svg{display:block!important;width:100%!important}
}
</style>
</head>
<body>
<header><h1>Light studies</h1>
<p>Drop a photo on a slide or choose a file below. Images stay on this device. If downloads are blocked, open this file in a browser and print to PDF.</p>
<noscript>View and print the artwork here. Enable JavaScript for local photos and PNG previews.</noscript>
</header>
<main>
<article><section>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" role="img" aria-label="Dawn. A pale sun rises behind rust-colored hills." fill="#361f2b" font-family="serif">
<rect width="1080" height="1350" fill="#ffdba3"/>
<path fill="#ff865c" d="M0 168H1080V970H0Z"/>
<circle fill="#ffefad" cx="665" cy="561" r="265"/>
<path fill="#c54632" d="M0 536Q315 523 529 708T1080 664V970H0Z"/>
<path d="M0 956Q345 707 542 790T1080 532V970H0Z"/>
<image data-slot="Dawn" y="168" width="1080" height="802" preserveAspectRatio="xMidYMid slice"/>
<text x="65" y="105" font-family="sans-serif" font-size="52">LIGHT STUDIES<tspan x="932">01</tspan></text>
<text x="52" y="1252" font-size="316" letter-spacing="-14">Dawn</text>
</svg>
</section></article>
<article><section>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" role="img" aria-label="Dusk. A red sun sinks into a dark blue sea." fill="#fce4c1" font-family="serif">
<rect width="1080" height="1350" fill="#182447"/>
<path fill="#838fcf" d="M0 168H1080V970H0Z"/>
<circle fill="#ff6a48" cx="388" cy="655" r="265"/>
<path fill="#334688" d="M0 660H1080V970H0Z"/>
<path fill="#ff976b" d="M172 671H612L239 704H550L274 744H510L203 785H615L255 761H358L205 728H456Z"/>
<image data-slot="Dusk" y="168" width="1080" height="802" preserveAspectRatio="xMidYMid slice"/>
<text x="65" y="105" font-family="sans-serif" font-size="52">LIGHT STUDIES<tspan x="932">02</tspan></text>
<text x="52" y="1252" font-size="316" letter-spacing="-14">Dusk</text>
</svg>
</section></article>
</main>
<script>
for(const event of ['dragover','drop'])window.addEventListener(event,e=>e.preventDefault())
const header=document.querySelector('header')
function button(parent,label,fn){
 const b=document.createElement('button')
 b.textContent=label
 b.onclick=fn
 parent.append(b)
 return b
}
button(header,'Print / PDF',()=>print())
const save=button(header,'Save HTML',()=>{
 const slots=[...document.querySelectorAll('image[href]')].map(el=>el.dataset.slot)
 if(!confirm('This file includes all artwork and full photos, even outside the crop. Keep it private. Photos included — '+(slots.join(', ')||'none')))return
 try{
  const copy=document.documentElement.cloneNode(true)
  copy.querySelectorAll('button,nav,output,img').forEach(el=>el.remove())
  copy.querySelectorAll('.zoom').forEach(el=>el.classList.remove('zoom'))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['<!doctype html>',copy.outerHTML],{type:'text/html'}))
  a.download='storyboard.html'
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  a.click()
 }catch{alert('Could not save. Print to PDF before closing.')}
})
async function decode(src){
 const image=new Image()
 image.src=src
 await image.decode()
 return image
}
function draw(source,width,height){
 const canvas=document.createElement('canvas')
 canvas.width=width
 canvas.height=height
 canvas.getContext('2d').drawImage(source,0,0)
 return canvas
}
document.querySelectorAll('article').forEach((card,i)=>{
 const frame=card.querySelector('section'),svg=card.querySelector('svg')
 frame.style.setProperty("--size",svg.getAttribute("width")+"px")
 const nav=document.createElement('nav'),status=document.createElement('output'),link=document.createElement('a')
 card.append(nav,status)
 const clear=()=>{frame.querySelector('img')?.remove();link.remove()}
 const zoom=button(nav,'100%',()=>zoom.textContent=frame.classList.toggle('zoom')?'Fit':'100%')
 const preview=button(nav,'Preview PNG',async()=>{
  preview.disabled=true
  clear()
  status.textContent='Rendering…'
  try{
   const image=await decode('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)))
   const png=await decode(draw(image,image.naturalWidth,image.naturalHeight).toDataURL())
   png.alt=svg.getAttribute('aria-label')
   frame.append(png)
   link.href=png.src
   link.download='slide-'+String(i+1).padStart(2,'0')+'.png'
   link.textContent='Download PNG'
   nav.append(link)
   status.textContent='Check this PNG before saving.'
  }catch{status.textContent='PNG failed. Retry or print to PDF.'}
  finally{preview.disabled=false}
 })
 if(!document.createElement('canvas').getContext('2d')||!Image.prototype.decode){
  preview.hidden=true
  status.textContent='PNG unavailable. Print to PDF.'
 }
 const slots=[...svg.querySelectorAll('image[data-slot]')]
 for(const slot of slots){
  const input=document.createElement('input'),label=document.createElement('label')
  input.type='file'
  input.accept='image/jpeg,image/png,image/webp'
  label.append(slot.dataset.slot+' ',input)
  nav.prepend(label)
  async function replace(file){
   if(!file)return
   if(save.disabled||preview.disabled){input.value="";alert("Wait for the current image, then try again.");return}
   save.disabled=preview.disabled=true
   try{
    if(!input.accept.split(',').includes(file.type))throw Error()
    const bitmap=await createImageBitmap(file)
    const canvas=draw(bitmap,bitmap.width,bitmap.height)
    bitmap.close()
    const src=canvas.toDataURL()
    await decode(src)
    slot.setAttribute('href',src)
    clear()
    status.textContent='Photo updated. Check the crop and revise the image description.'
   }catch{status.textContent='Photo unchanged. Try another PNG, JPEG or WebP.'}
   finally{input.value='';save.disabled=preview.disabled=false}
  }
  input.onchange=()=>replace(input.files[0])
  const target=slots.length===1?card:label
  target.ondragover=e=>e.preventDefault()
  target.ondrop=e=>{e.preventDefault();replace(e.dataTransfer.files[0])}
 }
})
</script>
<!--
MIT License

Copyright (c) 2026 KyaniteHQ

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
-->
</body>
</html>
```
