(() => {
  const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/(\d)\.(?=\d{3}\b)/g,'$1').trim()
  for (const input of document.querySelectorAll('[data-search]')) {
    const filter = input.closest('.filter')
    const status = filter.querySelector('[role=status]')
    const clear = filter.querySelector('button')
    const rows = Array.from(filter.closest('details,section').querySelectorAll('[data-row]'), row =>
      [row, fold([row.id, ...Array.from(row.querySelectorAll('span,b,small,a'), el=>el.textContent)].join(' '))])
    function search(){
      const terms = fold(input.value).split(/\s+/)
      let count = 0
      for (const [row, text] of rows){
        row.hidden = !terms.every(term=>text.includes(term))
        if (!row.hidden) count++
      }
      clear.hidden = !input.value
      status.textContent = count ? count+' / '+rows.length+' kết quả' : 'Không tìm thấy. Thử một từ ngắn hơn.'
    }
    input.addEventListener('input',search)
    clear.addEventListener('click',()=>{input.value='';search();input.focus()})
    search()
  }
  function reveal(){
    const row = document.getElementById(location.hash.slice(1))
    if (!row?.matches('details')) return
    if (row.hidden) row.closest('section').querySelector('.filter button').click()
    row.open = true
    requestAnimationFrame(()=>row.scrollIntoView({block:'start'}))
  }
  addEventListener('hashchange',reveal)
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(a && a.hash===location.hash) reveal()
  })
  addEventListener('keydown',e=>{
    if(e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase()==='h'){
      e.preventDefault()
      location.assign('../')
    }
  })
  reveal()
})()
