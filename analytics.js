document.addEventListener('DOMContentLoaded',async ()=>{
    const res=await fetch('/admin/analytics');
    if(!res.ok) return;
    const data=await res.json();
    document.getElementById('stats').textContent=JSON.stringify(data,null,2);
    const ctx=document.getElementById('tierChart').getContext('2d');
    new Chart(ctx,{type:'bar',data:{labels:Object.keys(data.usersByTier),datasets:[{label:'Users',data:Object.values(data.usersByTier),backgroundColor:'rgba(54, 162, 235, 0.5)'}]},options:{scales:{y:{beginAtZero:true}}}});
  });