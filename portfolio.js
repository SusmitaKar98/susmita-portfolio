const $ = selector => document.querySelector(selector)
const header = $('header')
const menu = $('.menu')
function toggleMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  if (open) $('nav a').focus({preventScroll:true})
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'))
document.querySelectorAll('a svg, button svg, .place svg').forEach(icon => icon.setAttribute('aria-hidden','true'))
document.addEventListener('click', e => {
  if (header.classList.contains('open') && !menu.contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout', e => {
  if (!header.contains(e.relatedTarget) && header.classList.contains('open')) toggleMenu(false)
})
const nav = [...document.querySelectorAll('nav a')]
function updateNav() {
  header.classList.toggle('scrolled', scrollY > 30)
  const current = nav.findLast(a => $(a.hash).getBoundingClientRect().top < innerHeight * .36)
  nav.forEach(a => {
    if (a === current && $('#contact').getBoundingClientRect().top > innerHeight * .6)
      a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll', updateNav, {passive:true})
updateNav()
let clearCopy
$('#copy').onclick = async () => {
  const status = $('.mail small')
  try {
    await navigator.clipboard.writeText($('.mail a').textContent)
    status.textContent = 'Email copied'
  } catch {
    getSelection().selectAllChildren($('.mail a'))
    status.textContent = 'Email selected for copying'
  }
  clearTimeout(clearCopy)
  clearCopy = setTimeout(() => status.textContent = '', 2900)
}

// Each example separates the analysis from the decision someone could make with it.
const studies = {
  retail: {
    label:'Finance · Group project and individual review',
    title:'Did both supermarkets recover?',
    intro:'I worked with two classmates on three years of financial ratios and helped select Sainsbury’s as a comparator for Tesco. At first the two margin trends looked remarkably similar.',
    sub:'Check which company the figures describe',
    detail:'When I revisited the figures, I found that one series belonged to a Sainsbury’s subsidiary. I checked the group accounts and compared both retailers on the same basis. Only Tesco’s profit margin recovered in 2024.',
    lab:'Group profit margins',
    choices:['2022','2023','2024'],
    render(i) {
      const [tesco,sainsburys] = [[3.31,2.86],[1.52,1.04],[3.36,.85]][i]
      return ['Tesco','Sainsbury’s'].map((name,n) => {
        const value = [tesco,sainsburys][n]
        return '<strong>'+name+' &nbsp; '+value.toFixed(2)+'%</strong><span style="width:'+value*25+'%;background:'+(n?'#923b50':'#22604f')+'"></span>'
      }).join('') + '<p>Gap of '+(tesco-sainsburys).toFixed(2)+' percentage points</p><small>Source · My MBA analysis of FAME group figures, 2022–24</small>'
    },
    takeaway:'Tesco’s margin finished just 0.05 percentage points above 2022, yet its return on capital employed rose from 6.12% to 8.62%. I’d separate the change in operating profit from the change in capital employed before attributing the recovery to better trading.'
  },
  charging: {
    label:'Marketing · Individual MBA project',
    title:'Who can charge here?',
    intro:'A public charger can be easy to spot and still feel off limits. I wanted to understand why drivers who regularly use public chargers might pass a dealership without pulling in.',
    sub:'Start with drivers who already charge in public',
    detail:'I prioritised drivers unfamiliar with Arnold Clark. They already need the service. A showroom entrance, however, can make charging feel like a benefit reserved for dealership customers. My proposal tackles that uncertainty at three points.',
    lab:'Follow a first-time visitor',
    choices:['Finding it','Arriving','Returning'],
    render(i) {
      return [
        'Show the charger entrance, pricing and public access in map listings. Track how often drivers ask for directions after viewing the listing.',
        'Place “Public charging · Open to everyone” at the entrance. Mark a route straight to the bays and offer a waiting area nearby. Count first-time charging sessions.',
        'Test a loyalty offer for frequent users. Track the share of new customers who come back within 30 days and the cost per additional repeat visit.'
      ][i]
    },
    takeaway:'I’d pilot the changes at a few sites and compare them with similar locations left unchanged. I’d measure the shift in first visits and repeat use at both sets of sites before expanding the programme. This is a proposed test.'
  },
  bakery: {
    label:'Operations · Group MBA project',
    title:'How many doughnuts should we bake?',
    intro:'Our team studied a bakery selling fresh mochi doughnuts alongside made-to-order cakes. Popular flavours could sell out early, but surplus doughnuts would lose their freshness by the next day.',
    sub:'Keep part of the day’s production flexible',
    detail:'We proposed baking in smaller batches through the day. We also suggested separate ordering and collection points so customers picking up a box could move past the queue for custom orders.',
    lab:'Try a two-batch plan',
    interactive:true,
    takeaway:'I’d record sales, stockouts and leftovers by flavour and time of day. The decision to add a second bake depends on whether the extra sales and lower waste cover the labour and oven time.'
  }
}
const dialog = $('dialog')
const ids = Object.keys(studies)
const next = $('#next')
let opener
function buildLab(study) {
  const lab = document.createElement('section')
  lab.className = 'lab'
  lab.setAttribute('aria-label', study.lab)
  const heading = '<h4>'+study.lab+'</h4>'
  if (study.interactive) {
    lab.innerHTML = heading + '<p>Suppose the bakery makes 60 in the morning and customers want 95 that day. Set the afternoon batch size.</p><label for="batch">Afternoon batch · <b></b></label><input id="batch" type="range" min="0" max="60" step="5" value="20"><output for="batch"></output><p><small>Illustrative numbers. This simple model assumes customers can wait for the second batch.</small></p>'
    const range = lab.querySelector('input')
    range.oninput = () => {
      const n = Number(range.value)
      lab.querySelector('b').textContent = n
      lab.querySelector('output').textContent = (60+n)+' baked · '+Math.min(95,60+n)+' sold · '+Math.max(0,n-35)+' left · '+Math.max(0,35-n)+' missed sales'
    }
    range.oninput()
  } else {
    lab.innerHTML = heading + '<div></div><output aria-live="polite"></output>'
    const buttons = study.choices.map((label,i) => {
      const button = document.createElement('button')
      button.textContent = label
      button.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b===button)))
        lab.querySelector('output').innerHTML = study.render(i)
      }
      lab.querySelector('div').append(button)
      return button
    })
    buttons[study === studies.retail ? 2 : 0].click()
  }
  return lab
}
// Each case has one interactive example. Keep its state and its space on the page
// while the visitor works with it in the reader.
const examples = new Map()
const summaries = {
  retail: 'I found a subsidiary in the data and checked both retailers’ group accounts. Only Tesco’s margin recovered in 2024.',
  charging: 'Can you charge here if you bought your car elsewhere? I proposed three ways to make public charging clearer for drivers.',
  bakery: 'Our team proposed a second bake to keep popular flavours available and limit waste. How many should go in the oven?'
}
for (const [i,id] of ids.entries()) {
  const card = $('#'+id)
  const link = card.querySelector('a')
  const title = card.querySelector('h3').textContent
  const subject = card.querySelector('.eyebrow')
  subject.textContent = subject.textContent.split('/').pop().trim()
  card.querySelector('p:not(.eyebrow)').textContent = summaries[id]
  link.firstChild.textContent = 'Read the case study '
  link.setAttribute('aria-label','Read the case study about '+title)
  link.setAttribute('aria-haspopup','dialog')
  const heading = document.querySelectorAll('#skills h3')[i]
  const example = document.createElement('a')
  example.href = '#'+id
  example.textContent = heading.textContent
  example.append(link.querySelector('svg').cloneNode(true))
  example.setAttribute('aria-label',heading.textContent+' example, '+title)
  heading.replaceChildren(example)
  const slot = document.createElement('div')
  slot.className = 'example-slot'
  const lab = buildLab(studies[id])
  link.before(slot)
  slot.append(lab)
  examples.set(id,{slot,lab})
}

function restoreExample() {
  for (const {slot,lab} of examples.values()) {
    if (slot.contains(lab)) continue
    slot.append(lab)
    slot.style.height = ''
  }
}

function openExample(id) {
  const {slot,lab} = examples.get(id)
  slot.style.height = slot.offsetHeight+'px'
  $('#example').replaceWith(lab)
}

dialog.addEventListener('close',restoreExample)

function route() {
  const id = location.hash.slice(6)
  if (!location.hash.startsWith('#case-') || !ids.includes(id)) {
    if (dialog.open) { restoreExample(); dialog.close() }
    return
  }
  if (!dialog.open) opener = document.activeElement
  restoreExample()
  const study = studies[id]
  $('#case-body').innerHTML = '<p class="eyebrow">'+study.label+'</p><h2 id="case-title">'+study.title+'</h2><p>'+study.intro+'</p><h3>'+study.sub+'</h3><p>'+study.detail+'</p><div id="example"></div><h3>What I’d check next</h3><p>'+study.takeaway+'</p>'
  openExample(id)
  next.href = '#case-'+ids[(ids.indexOf(id)+1)%ids.length]
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('.close').focus({preventScroll:true})
}
function closeStudy() {
  restoreExample()
  dialog.close()
  if (opener?.matches('.card a')) {
    history.replaceState(null,'','#'+opener.closest('article').id)
    opener.focus({preventScroll:true})
  } else {
    location.hash = 'cases'
  }
}
$('.close').onclick = closeStudy
dialog.oncancel = e => { e.preventDefault(); closeStudy() }
dialog.onclick = e => { if (e.target===dialog) closeStudy() }
next.onclick = e => { e.preventDefault(); history.replaceState(null,'',next.hash); route() }
addEventListener('hashchange',route)
route()

// Keep each photographer's credit and licence alongside the case studies.
const credits = document.createElement('details')
credits.className = 'photo-credits'
credits.innerHTML = `
  <summary>Photo credits</summary>
  <p>The photographs come from Wikimedia Commons. The Arnold Clark photo shows the Nottingham dealership. The doughnuts are an example of the style studied in the Glasgow bakery project and come from a different source.</p>
  <ul>
    <li><a href="https://commons.wikimedia.org/wiki/File:Tesco_Extra_store_on_Maryhill_Road%2C_Glasgow_(geograph_5856045).jpg" target="_blank" rel="noopener noreferrer">Tesco Extra store on Maryhill Road, Glasgow</a> by Garry Cornes · <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Sainsbury%27s_local%2C_Charlton_-_geograph.org.uk_-_7736206.jpg" target="_blank" rel="noopener noreferrer">Sainsbury’s Local, Charlton</a> by N Chadwick · <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Arnold_Clark_Motorstore%2C_Wilford%2C_Nottingham.jpg" target="_blank" rel="noopener noreferrer">Arnold Clark Motorstore, Wilford, Nottingham</a> by Andrew Abbott · <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Mochi-Donuts-TM.jpg" target="_blank" rel="noopener noreferrer">Mochi-Donuts-TM</a> by Psc.bltl · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></li>
  </ul>
  <p>Each photograph was resized and converted to WebP. The page crops the view to fit the screen. Each photograph and its adapted version remain under the linked licence.</p>`
$('.deck').after(credits)
const captions = {
  retail: 'Tesco Extra in Glasgow and Sainsbury’s Local in Charlton, side by side.',
  charging: 'Arnold Clark Motorstore in Wilford, Nottingham.',
  bakery: 'A tray of glazed mochi doughnuts, shown as an example.'
}
for (const [id,caption] of Object.entries(captions)) {
  const photo = document.querySelector('#'+id+' .art')
  photo.setAttribute('role','img')
  photo.setAttribute('aria-label', caption)
}
