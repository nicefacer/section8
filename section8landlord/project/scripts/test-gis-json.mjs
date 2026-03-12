const RF_HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.redfin.com/',
};

// Test Atlanta (30756), Dallas (30794), LA (11203)
for (const [name, regionId] of [['Atlanta GA', 30756], ['Dallas TX', 30794], ['Los Angeles CA', 11203]]) {
  const p = new URLSearchParams({ al:'1', region_id: String(regionId), region_type:'6', status:'9', uipt:'1,2,3,4', num_homes:'50', v:'8', sf:'1,2,3,5,6,7' });
  const res = await fetch('https://www.redfin.com/stingray/api/gis?' + p, { headers: RF_HDRS });
  const raw = await res.text();
  const idx = raw.indexOf('&&');
  const json = JSON.parse(idx >= 0 ? raw.slice(idx + 2) : raw);
  const homes = json?.payload?.homes ?? [];
  console.log(name + ': status=' + res.status + ' homes=' + homes.length);
  if (homes[0]) {
    const h = homes[0];
    console.log('  -> ' + (h.streetLine?.value||'?') + ' ' + (h.city||'?') + ' ' + (h.state||'?') + ' $' + (h.price?.value||0));
  }
}
