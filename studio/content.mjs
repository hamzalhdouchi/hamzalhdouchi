// Everything you may want to edit lives here. Change it, push, and the
// "Refresh profile art" workflow redraws every image.

export const profile = {
  user: 'hamzalhdouchi',
  name: 'Hamza Lhadouchi',
  line: 'Full-stack developer, calling at all stops from browser to database.',
  farewell: 'Mind the gap between localhost and production.',
};

// The departures board. Keep destinations to 26 characters and statuses to 12.
// `line` picks the colour: B backend, L languages, F frontend, D data, C cloud, T tools, or null for white.
export const board = [
  { line: 'B', sign: 'Backend', to: 'Microservices architecture', status: 'Learning' },
  { line: 'C', sign: 'Cloud', to: 'AWS cloud services', status: 'Learning' },
  { line: 'B', sign: 'Backend', to: 'Advanced Spring Boot', status: 'Learning' },
  { line: null, sign: 'Full stack', to: 'Full stack web projects', status: 'Join me' },
  { line: 'C', sign: 'Cloud', to: 'Cloud architecture, DevOps', status: 'Help welcome' },
  { line: 'C', sign: 'Cloud', to: 'Cloud native applications', status: 'Goal' },
];

// Project cards. Each stop is [technology, line colour]. Four stops fit best.
export const projects = [
  {
    id: 'streamforge', url: 'https://github.com/hamzalhdouchi/StreamForge-ModernMicroservicesStreaming', name: 'StreamForge',
    about: 'A video streaming backend built as microservices behind a single API gateway.',
    stops: [['Java', 'L'], ['Spring Cloud', 'B'], ['MySQL', 'D'], ['Docker', 'C']],
  },
  {
    id: 'smart-city-hub', url: 'https://github.com/hamzalhdouchi/Smart-City-Hub-BackEnd', name: 'Smart City Hub',
    about: 'Citizens report incidents on a map, city agents resolve them, and updates arrive live.',
    stops: [['React', 'F'], ['WebSocket', 'T'], ['Spring Boot', 'B'], ['PostgreSQL', 'D']],
  },
  {
    id: 'restaurant', url: 'https://github.com/hamzalhdouchi/FILL_rouge', name: 'Restaurant platform',
    about: 'Order from the table by QR code, share the bill, book ahead or get it delivered.',
    stops: [['React', 'F'], ['Laravel', 'B'], ['PayPal', 'T'], ['PostgreSQL', 'D']],
  },
  {
    id: 'smartlogi', url: 'https://github.com/hamzalhdouchi/SmartLogi-Delivery-Management-System-V-0.1.0', name: 'SmartLogi',
    about: 'Parcel delivery management for a Moroccan courier, from pickup request to doorstep.',
    stops: [['Spring Boot', 'B'], ['Swagger', 'T'], ['Liquibase', 'T'], ['PostgreSQL', 'D']],
  },
];

export const contacts = [
  { id: 'portfolio', url: 'https://hamza-lhadouchi.vercel.app/', name: 'Portfolio', handle: 'hamza-lhadouchi.vercel.app' },
  { id: 'linkedin', url: 'https://www.linkedin.com/in/hamza-lhadouchi', name: 'LinkedIn', handle: 'in/hamza-lhadouchi' },
  { id: 'instagram', url: 'https://www.instagram.com/hamza_lh2_/', name: 'Instagram', handle: '@hamza_lh2_' },
];

// Lines of the stack map. Coordinates are on a 1280 x 772 canvas.
// `track` is the route (45 and 90 degree bends look best). Each stop is
// [name, x, y, label side]. A "|" in a name breaks the label onto two lines.
export const lines = {
  F: {
    name: 'Frontend', sign: [40, 165],
    track: [[60, 165], [825, 165], [925, 265]],
    stops: [['Framer|Motion', 205, 165, 'above'], ['Tailwind|CSS', 315, 165, 'above'], ['React', 425, 165, 'above'], ['JSP', 925, 265, 'right']],
  },
  L: {
    name: 'Languages', sign: [40, 255],
    track: [[60, 255], [465, 255], [555, 345], [1070, 345]],
    stops: [['HTML5', 205, 255, 'below'], ['CSS3', 315, 255, 'below'], ['TypeScript', 425, 255, 'below'], ['JavaScript', 625, 345, 'above'], ['PHP', 775, 345, 'above'], ['Java', 925, 345, 'upright'], ['Python', 1070, 345, 'above']],
  },
  B: {
    name: 'Backend', sign: [228, 715],
    track: [[260, 715], [300, 715], [590, 425], [1070, 425]],
    stops: [['REST API', 410, 605, 'downright'], ['Express.js', 500, 515, 'downright'], ['Node.js', 625, 425, 'below'], ['Laravel', 775, 425, 'below'], ['Spring Boot', 925, 425, 'downright'], ['Microservices', 1070, 425, 'above']],
  },
  T: {
    name: 'Tools', sign: [40, 605],
    track: [[60, 605], [1000, 605]],
    stops: [['Postman', 205, 605, 'below'], ['Swagger', 315, 605, 'below'], ['REST API', 410, 605, null], ['SLF4J', 560, 605, 'below'], ['MapStruct', 690, 605, 'below'], ['Tomcat', 825, 605, 'below'], ['Liquibase', 1000, 605, 'above']],
  },
  D: {
    name: 'Data', sign: [520, 695],
    track: [[540, 695], [1060, 695], [1100, 655], [1100, 545], [1060, 505], [925, 505]],
    stops: [['Firebase', 650, 695, 'below'], ['MongoDB', 765, 695, 'below'], ['MySQL', 880, 695, 'below'], ['PostgreSQL', 1000, 695, 'below'], ['Hibernate', 1040, 505, 'above'], ['JPA', 925, 505, 'below']],
  },
  C: {
    name: 'Cloud and DevOps', sign: [1062, 84],
    track: [[1160, 84], [1160, 695]],
    stops: [['Git', 1160, 165, 'right'], ['GitHub', 1160, 255, 'right'], ['Maven', 1160, 340, 'right'], ['Docker', 1160, 425, 'right'], ['AWS', 1160, 515, 'right'], ['EC2', 1160, 605, 'right'], ['S3', 1160, 695, 'right']],
  },
};

// White links: tools that work together.
export const links = [
  ['Tailwind|CSS', 'CSS3'], ['React', 'TypeScript'], ['JSP', 'Java'], ['JavaScript', 'Node.js'],
  ['PHP', 'Laravel'], ['Java', 'Spring Boot'], ['Spring Boot', 'JPA'], ['Microservices', 'Docker'], ['Liquibase', 'PostgreSQL'],
];

// The platform sign shows one of these a day: [question, answer].
export const jokes = [
  ['Why was the REST API so calm?', 'It never kept any state.'],
  ['Why did the microservice move out?', 'It wanted a database of its own.'],
  ['What did the container say on moving day?', 'It works on my machine, so I brought the machine.'],
  ['How does a Java developer order coffee?', 'Through a CoffeeFactoryBeanProvider.'],
  ['Why did the TypeScript developer get lost?', 'He refused to accept any directions.'],
  ['Why did the cache refuse to apologise?', 'It was still serving the old version of events.'],
  ['What do you call a bug found on Friday at 5 pm?', 'A Monday feature.'],
  ['Why was the Spring bean never lonely?', 'Someone always injected a friend.'],
  ['How many commits does it take to fix a typo?', 'Three: fix, fix again, final fix.'],
  ['Why is the database always last to leave?', 'It has to wait for every transaction.'],
  ['What did Git say after the merge conflict?', 'Honestly, I can see both versions.'],
  ['Why do backend developers love trains?', 'Every request gets a route.'],
  ['What did the 404 page tell its therapist?', 'I feel like nobody can find me.'],
  ['Why was the pull request so nervous?', 'Everybody kept leaving comments.'],
  ['How do you know the deploy went well?', 'Nobody is typing in the channel.'],
  ['Why did the primary key feel special?', 'There was nobody else like it.'],
  ['Why did the load balancer get promoted?', 'It really knew how to delegate.'],
  ['Why did the CSS file leave the div?', 'It needed some margin.'],
  ['What is a monolith afraid of?', 'Being asked to split the bill.'],
  ['Why did nobody trust the staging server?', 'Nothing it said was ever real.'],
  ['Why was the callback so late?', 'It was waiting on a promise.'],
];
