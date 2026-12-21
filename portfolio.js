const $ = selector => document.querySelector(selector)
const header = $('header')
const menu = $('.menu')
function toggleMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))

}
menu.onclick = event => {
  const open = !header.classList.contains('open')
  toggleMenu(open)
  if (open && event.detail === 0) $('nav a').focus({preventScroll:true})
}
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
// Touch browsers can blur a link before delivering its click.
document.addEventListener('focusin', e => {
  if (!header.contains(e.target) && header.classList.contains('open')) toggleMenu(false)
})
const nav = [...document.querySelectorAll('nav a')]
header.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return
  event.preventDefault()
  toggleMenu(false)
  if (location.hash !== link.hash) history.pushState(null,'',link.hash)
  target.tabIndex = -1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start',behavior:'instant'})
})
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
    label:'Financial Information and Analysis · Group project and individual review',
    title:'Did both supermarkets recover?',
    intro:'I helped select Sainsbury’s as Tesco’s closest comparator by revenue and customer base using MarketLine. I analysed three years of FAME ratios with two classmates, co-produced the financial slides and completed the competitor analysis.',
    sub:'One reporting entity changed the conclusion',
    detail:'My original chart used Sainsbury’s Supermarkets Ltd. Its margin rose from 0.51% to 0.98% in 2024. When I checked J Sainsbury plc in my individual review, the group margin had fallen from 1.04% to 0.85%. Only Tesco recovered.',
    lab:'Group profit margins',
    choices:['2022','2023','2024'],
    render(i) {
      const [tesco,sainsburys] = [[3.31,2.86],[1.52,1.04],[3.36,.85]][i]
      return ['Tesco','Sainsbury’s'].map((name,n) => {
        const value = [tesco,sainsburys][n]
        return '<strong>'+name+' &nbsp; '+value.toFixed(2)+'%</strong><span style="width:'+value*25+'%;background:'+(n?'#923b50':'#22604f')+'"></span>'
      }).join('') + '<p>Gap of '+(tesco-sainsburys).toFixed(2)+' percentage points</p><small>Source · My MBA analysis of FAME group figures, 2022–24</small>'
    },
    takeaway:'Tesco’s return on capital employed rose from 6.12% in 2022 to 8.62% in 2024, while its margin rose just 0.05 percentage points. I’d separate changes in operating profit from changes in capital employed. For our food waste balanced scorecard, I’d track waste per tonne sold alongside product availability. Empty shelves can make waste figures look better, and a fixed disposal fee may leave costs unchanged.'
  },
  charging: {
    label:'Marketing Management · Individual business report',
    title:'Why might drivers pass a public charger?',
    intro:'I compared five customer segments and mapped how drivers might perceive Arnold Clark Charge. Even with competitive prices and free coffee, a charger on dealership grounds can look reserved for showroom customers.',
    sub:'Make public access clear before the first visit',
    detail:'I prioritised independent EV drivers and frequent public charging users unfamiliar with the network, with new EV owners as a secondary audience. I used the AIDA model to plan how drivers could notice the site, check prices, see other drivers’ experiences and find a bay.',
    lab:'Follow a first-time visitor',
    choices:['Finding it','Arriving','Returning'],
    render(i) {
      return [
        'Use Google Maps ads and roadside billboards to show the chargers are public. Link QR codes to directions and tariffs.',
        'Mark the entrance as open to everyone. Direct drivers to the bays and move the coffee and waiting area closer so they can stay outside the showroom.',
        'Test a loyalty discount for frequent users and partnerships with local cafés. Track whether more drivers return to charge.'
      ][i]
    },
    takeaway:'I proposed a pilot at selected dealerships. I’d compare changes before and after the campaign with similar sites that kept their existing approach. I’d track awareness and consideration, then look for first-time sessions, repeat use and charger utilisation.'
  },
  bakery: {
    label:'Operations Management · Group poster',
    title:'What did customers see at JellyCake?',
    intro:'Four wide windows gave passers-by a view of the desserts and part of the kitchen. Inside, our group mapped the seating area, candy bar, doughnut and cake displays, and collaboration corner. We found that the products were easy to see, but the queue and ingredient information were less clear.',
    sub:'Two kinds of service at one counter',
    detail:'Walk-in customers could pick up a ready-made dessert quickly. A personalised birthday cake offered more choice but took longer and cost more to produce. We used SIPOC to map the process from customer orders and ingredients to the finished products, then examined volume, variety, changes in demand and visibility.',
    lab:'What we observed',
    choices:['Queues','Quality','Allergens'],
    render(i) {
      return [
        'At peak times, it could be hard to tell who was waiting to order and who was collecting a purchase. The queue gave customers few clues about where to stand.',
        'The shop offered rotating glazes and a distinctive chewy texture. In our group’s assessment, texture scored 5 out of 5, freshness 4.5 and appearance 4.',
        'Ingredients and allergens were not clearly displayed beside the baked goods. In our risk assessment, allergen safety had the highest severity rating at 8 out of 10.'
      ][i]
    },
    conclusion:'What our group recommended',
    takeaway:'To make the queue easier to follow, we proposed separate ordering and collection points. We also recommended visible ingredient lists, colour-coded allergen labels and separate trays and tongs. These were proposals from our group study.'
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
  return lab
}
// Each case has one interactive example. Keep its state and its space on the page
// while the visitor works with it in the reader.
const examples = new Map()
const summaries = {
  retail: 'I found a subsidiary in the data and checked both retailers’ group accounts. Only Tesco’s margin recovered in 2024.',
  charging: 'I compared five driver segments and proposed a pilot to see whether clearer public access could attract new users and encourage repeat visits.',
  bakery: 'At JellyCake in Glasgow, customers could see into the kitchen through four wide windows. At the counter, it was harder to see where to queue or which products contained allergens.'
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
  $('#case-body').innerHTML = '<p class="eyebrow">'+study.label+'</p><h2 id="case-title">'+study.title+'</h2><p>'+study.intro+'</p><h3>'+study.sub+'</h3><p>'+study.detail+'</p><div id="example"></div><h3>'+(study.conclusion || 'What I’d check next')+'</h3><p>'+study.takeaway+'</p>'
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
$('footer').append(credits)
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
