
(function(){
  'use strict';
  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone:'Asia/Kolkata', weekday:'short', day:'2-digit', month:'short', year:'numeric'
  });
  const timeFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', second:'2-digit',
    hour12:true
  });
  function updateRL33Clocks(){
    const now = new Date();
    const dateText = dateFormatter.format(now);
    const timeText = timeFormatter.format(now);
    document.querySelectorAll('[data-rl33-clock]').forEach(function(clock){
      const dateNode = clock.querySelector('.rl33-clock-date');
      const timeNode = clock.querySelector('.rl33-clock-time');
      if(dateNode) dateNode.textContent = dateText;
      if(timeNode) timeNode.textContent = timeText;
    });
  }
  updateRL33Clocks();
  window.setInterval(updateRL33Clocks, 1000);
})();
