const banner = String.raw`
  _____    _   _     U  ___ u  ____     ____     
 |_ " _|  |'| |'|     \/"_ \/U|  _"\ u / __"| u  
   | |   /| |_| |\    | | | |\| |_) |/<\___ \/   
  /| |\  U|  _  |u.-,_| |_| | |  __/   u___) |   
 u |_|U   |_| |_|  \_)-\___/  |_|      |____/>>  
 _// \\_  //   \\       \\    ||>>_     )(  (__) 
(__) (__)(_" ) ("_)     (__)  (__)__)   (__)      
`;

function getTime() {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(new Date());
}

function log(message) {
  console.log(`[${getTime()}] ${message}`);
}

function printBanner() {
  console.clear();
  console.log(banner);
  console.log('────────────────────────────────────────────────────');
}

module.exports = { log, printBanner };
