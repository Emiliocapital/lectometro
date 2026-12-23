// Lectómetro · búsqueda tolerante de libros, autores y ediciones (Open Library).
// Módulo puro: sin base de datos ni dependencias. `fx(url, opt, ttl)` es el fetch JSON con caché que inyecta la API.
const OL = "https://openlibrary.org";
const TTL = 43200, TOPE_PETICIONES = 5, POR_PAGINA = 24, ESPERA_MS = 7500, PLAZO_MS = 16000;

/* ---------- vocabulario: autores y títulos muy leídos (corrige erratas sin gastar peticiones) ---------- */
const AUTORES = `Gabriel García Márquez|Isabel Allende|Mario Vargas Llosa|Julio Cortázar|Jorge Luis Borges|Juan Rulfo|Octavio Paz|Carlos Fuentes|Pablo Neruda|Gabriela Mistral|Miguel de Cervantes|Federico García Lorca|Antonio Machado|Miguel de Unamuno|Benito Pérez Galdós|Carlos Ruiz Zafón|Arturo Pérez-Reverte|Javier Marías|Almudena Grandes|Rosa Montero|Fernando Aramburu|Ildefonso Falcones|Julia Navarro|María Dueñas|Eduardo Mendoza|Camilo José Cela|Miguel Delibes|Carmen Laforet|Ana María Matute|Juan Gómez-Jurado|Eva García Sáenz de Urturi|Dolores Redondo|Javier Castillo|Megan Maxwell|Elísabet Benavent|Elena Poniatowska|Juan José Arreola|José Emilio Pacheco|Rosario Castellanos|Laura Esquivel|Ángeles Mastretta|Elena Garro|Jorge Ibargüengoitia|Carlos Monsiváis|Mariano Azuela|Sor Juana Inés de la Cruz|Valeria Luiselli|Fernanda Melchor|Guadalupe Nettel|Juan Villoro|Xavier Velasco|Paco Ignacio Taibo|José Agustín|Amado Nervo|Jaime Sabines|Mario Benedetti|Eduardo Galeano|Horacio Quiroga|Juan Carlos Onetti|Ernesto Sabato|Adolfo Bioy Casares|Silvina Ocampo|Alejandra Pizarnik|Roberto Arlt|Mariana Enríquez|Samanta Schweblin|Roberto Bolaño|José Donoso|Alejandro Zambra|Nicanor Parra|Alejo Carpentier|José Lezama Lima|Leonardo Padura|Miguel Ángel Asturias|Augusto Monterroso|Rubén Darío|César Vallejo|Alfredo Bryce Echenique|Fernando Vallejo|Laura Restrepo|Álvaro Mutis|Paulo Coelho|Clarice Lispector|Jorge Amado|Machado de Assis|José Saramago|Fernando Pessoa|Stephen King|J. K. Rowling|J. R. R. Tolkien|George R. R. Martin|George Orwell|Aldous Huxley|Ray Bradbury|Isaac Asimov|Arthur C. Clarke|Philip K. Dick|Frank Herbert|Andy Weir|Cixin Liu|Ursula K. Le Guin|Margaret Atwood|H. P. Lovecraft|Edgar Allan Poe|Mary Shelley|Bram Stoker|H. G. Wells|Jules Verne|Arthur Conan Doyle|Agatha Christie|Dan Brown|Ken Follett|John Grisham|John Katzenbach|Stieg Larsson|Jo Nesbø|Patricia Highsmith|Raymond Chandler|Joël Dicker|Gillian Flynn|Paula Hawkins|Umberto Eco|Italo Calvino|Elena Ferrante|Alessandro Baricco|Dante Alighieri|William Shakespeare|Jane Austen|Charlotte Brontë|Emily Brontë|Charles Dickens|Oscar Wilde|Virginia Woolf|James Joyce|Lewis Carroll|Robert Louis Stevenson|Rudyard Kipling|Daniel Defoe|Jonathan Swift|C. S. Lewis|Roald Dahl|Neil Gaiman|Terry Pratchett|Douglas Adams|Brandon Sanderson|Patrick Rothfuss|Andrzej Sapkowski|Leigh Bardugo|Sarah J. Maas|Rebecca Yarros|Holly Black|Cassandra Clare|Suzanne Collins|Veronica Roth|James Dashner|Rick Riordan|Stephenie Meyer|John Green|Jeff Kinney|Colleen Hoover|Ali Hazelwood|Emily Henry|Taylor Jenkins Reid|Jojo Moyes|Nicholas Sparks|E. L. James|Anna Todd|Alice Kellen|Mercedes Ron|Joana Marcús|Ernest Hemingway|F. Scott Fitzgerald|John Steinbeck|William Faulkner|J. D. Salinger|Harper Lee|Toni Morrison|Sylvia Plath|Mark Twain|Herman Melville|Truman Capote|Paul Auster|Philip Roth|Cormac McCarthy|Donna Tartt|Khaled Hosseini|Haruki Murakami|Yukio Mishima|Yasunari Kawabata|Osamu Dazai|Kazuo Ishiguro|Han Kang|Franz Kafka|Hermann Hesse|Thomas Mann|Günter Grass|Patrick Süskind|Michael Ende|Stefan Zweig|Bernhard Schlink|Erich Maria Remarque|Friedrich Nietzsche|Arthur Schopenhauer|Immanuel Kant|Karl Marx|Sigmund Freud|Carl Jung|Johann Wolfgang von Goethe|Rainer Maria Rilke|Milan Kundera|Fiódor Dostoyevski|León Tolstói|Antón Chéjov|Nikolái Gógol|Aleksandr Pushkin|Mijaíl Bulgákov|Vladimir Nabokov|Aleksandr Solzhenitsyn|Iván Turguénev|Svetlana Aleksiévich|Antoine de Saint-Exupéry|Albert Camus|Jean-Paul Sartre|Simone de Beauvoir|Victor Hugo|Alexandre Dumas|Gustave Flaubert|Honoré de Balzac|Marcel Proust|Voltaire|Molière|Charles Baudelaire|Arthur Rimbaud|Guy de Maupassant|Émile Zola|Stendhal|Annie Ernaux|Michel Houellebecq|Marguerite Duras|Michel Foucault|Platón|Aristóteles|Homero|Sófocles|Séneca|Marco Aurelio|Epicteto|Nicolás Maquiavelo|Sun Tzu|Yuval Noah Harari|James Clear|Mark Manson|Robert Kiyosaki|Robert Greene|Dale Carnegie|Napoleon Hill|Stephen R. Covey|Morgan Housel|Daniel Kahneman|Charles Duhigg|Tim Ferriss|Simon Sinek|Malcolm Gladwell|Brené Brown|Eckhart Tolle|Deepak Chopra|Miguel Ruiz|Robin Sharma|Viktor Frankl|Walter Riso|Mario Alonso Puig|Marian Rojas Estapé|Francesc Miralles|Byung-Chul Han|Eric Ries|Peter Thiel|Walter Isaacson|Carl Sagan|Stephen Hawking|Richard Dawkins|Oliver Sacks|Siddhartha Mukherjee|Ana Frank|Michelle Obama|Malala Yousafzai|Alice Munro|Alice Walker|Chimamanda Ngozi Adichie|Chinua Achebe|Orhan Pamuk|Naguib Mahfuz|Rabindranath Tagore|Anne Rice|Danielle Steel|Diana Gabaldon|Noah Gordon|Christopher Paolini|Cornelia Funke|Laura Gallego|Jordi Sierra i Fabra|Gloria Fuertes|Hans Christian Andersen|María Elena Walsh|Quino|Alan Moore|Art Spiegelman|Marjane Satrapi|Louisa May Alcott|Thomas Harris|Chuck Palahniuk|Anthony Burgess|William Golding|Irvine Welsh|Matt Haig|Fredrik Backman|Madeline Miller|R. F. Kuang|Freida McFadden|Alex Michaelides|Jack Kerouac|Charles Bukowski|Kurt Vonnegut|Boris Pasternak|Gaston Leroux|Tatiana Țîbuleac|Irene Vallejo|Santiago Posteguillo|Javier Cercas|Manuel Vilas|Luis Sepúlveda|Antonio Skármeta|Gioconda Belli|Sergio Ramírez|Héctor Abad Faciolince|Juan Gabriel Vásquez|Pilar Quintana|Dolores Reyes|Claudia Piñeiro|Kristin Hannah|Maggie O'Farrell|Bonnie Garmus|Enrique Vila-Matas|Carmen Martín Gaite|Eloy Moreno|J. J. Benítez|Leopoldo Alas Clarín|Lope de Vega|Calderón de la Barca|Francisco de Quevedo|Garcilaso de la Vega|Tirso de Molina|Miguel Hernández|Rafael Alberti|Luis Cernuda|Pedro Salinas|Gustavo Adolfo Bécquer|Emilia Pardo Bazán|Pío Baroja|Ramón del Valle-Inclán|Juan Ramón Jiménez|Rosalía de Castro|Torcuato Luca de Tena|Alfonsina Storni|José Martí|José Hernández|Rómulo Gallegos|Ricardo Piglia|César Aira|Leila Guerriero|Selva Almada|Camila Sosa Villada|Cristina Rivera Garza|Brenda Navarro|Benito Taibo|Alberto Ruy Sánchez|Daniel Goleman|Edith Eger|Rafael Santandreu|Alice Oseman|Casey McQuiston|Jenny Han|Becky Albertalli|Penelope Douglas|Elena Armas|Lucy Score|Hannah Grace|Holly Jackson|Shari Lapena|Harlan Coben|Lee Child|Michael Connelly|Henning Mankell|Camilla Läckberg|Andrea Camilleri|Pierre Lemaitre|Robin Hobb|Joe Abercrombie|Michael Crichton|William Gibson|Orson Scott Card|Stanisław Lem|Ted Chiang|Octavia Butler|Blake Crouch|Hanya Yanagihara|Sally Rooney|Ocean Vuong|Rupi Kaur|Giovanni Boccaccio|Jean Rhys|Joseph Conrad|Henry James|Jack London|Nathaniel Hawthorne|Emily Dickinson|Walt Whitman|T. S. Eliot|Samuel Beckett|Eugène Ionesco|Bertolt Brecht|Henrik Ibsen|Heródoto|Virgilio|Ovidio|Esquilo|Eurípides|Baruch Spinoza|René Descartes|Jean-Jacques Rousseau|John Locke|Adam Smith|Hannah Arendt|Slavoj Žižek|Zygmunt Bauman`.split("|");
// "Título en español|Título con el que lo registra Open Library|Apellido"
const TITULOS = `Cien años de soledad||García Márquez
El amor en los tiempos del cólera||García Márquez
Crónica de una muerte anunciada||García Márquez
El coronel no tiene quien le escriba||García Márquez
La casa de los espíritus||Allende
Pedro Páramo||Rulfo
El llano en llamas||Rulfo
Rayuela||Cortázar
Don Quijote de la Mancha||Cervantes
La sombra del viento||Ruiz Zafón
El laberinto de los espíritus||Ruiz Zafón
El juego del ángel||Ruiz Zafón
Como agua para chocolate||Esquivel
El laberinto de la soledad||Paz
Las batallas en el desierto||Pacheco
La ciudad y los perros||Vargas Llosa
La tregua||Benedetti
Los detectives salvajes||Bolaño
El túnel||Sabato
Ficciones||Borges
El Aleph||Borges
Bodas de sangre||García Lorca
La casa de Bernarda Alba||García Lorca
El infinito en un junco||Vallejo
Reina roja||Gómez-Jurado
La catedral del mar||Falcones
Patria||Aramburu
El principito|Le petit prince|Saint-Exupéry
Harry Potter y la piedra filosofal|Harry Potter and the Philosopher's Stone|Rowling
Harry Potter y la cámara secreta|Harry Potter and the Chamber of Secrets|Rowling
Harry Potter y el prisionero de Azkaban|Harry Potter and the Prisoner of Azkaban|Rowling
Harry Potter y el cáliz de fuego|Harry Potter and the Goblet of Fire|Rowling
Harry Potter y la Orden del Fénix|Harry Potter and the Order of the Phoenix|Rowling
Harry Potter y el misterio del príncipe|Harry Potter and the Half-Blood Prince|Rowling
Harry Potter y las reliquias de la muerte|Harry Potter and the Deathly Hallows|Rowling
Los juegos del hambre|The Hunger Games|Collins
En llamas|Catching Fire|Collins
Sinsajo|Mockingjay|Collins
Balada de pájaros cantores y serpientes|The Ballad of Songbirds and Snakes|Collins
Hábitos atómicos|Atomic Habits|Clear
El sutil arte de que te importe un carajo|The Subtle Art of Not Giving a F*ck|Manson
El marciano|The Martian|Weir
Proyecto Hail Mary|Project Hail Mary|Weir
De animales a dioses|Sapiens|Harari
Rebelión en la granja|Animal Farm|Orwell
Un mundo feliz|Brave New World|Huxley
Crimen y castigo|Преступление и наказание|Dostoyevski
Los hermanos Karamázov|Братья Карамазовы|Dostoyevski
Noches blancas|Белые ночи|Dostoyevski
Memorias del subsuelo|Записки изъ подполья|Dostoyevski
El idiota|Идиот|Dostoyevski
Guerra y paz|Война и мир|Tolstói
Ana Karenina|Анна Каренина|Tolstói
El maestro y Margarita|Мастер и Маргарита|Bulgákov
La metamorfosis|Die Verwandlung|Kafka
El proceso|Der Prozess|Kafka
El lobo estepario|Der Steppenwolf|Hesse
La historia interminable|Die unendliche Geschichte|Ende
El perfume|Das Parfum|Süskind
Así habló Zaratustra|Also sprach Zarathustra|Nietzsche
El hombre en busca de sentido|Man's Search for Meaning|Frankl
El diario de Ana Frank|Het Achterhuis|Frank
El extranjero|L'étranger|Camus
La peste|La peste|Camus
Los miserables|Les Misérables|Hugo
El conde de Montecristo|Le comte de Monte-Cristo|Dumas
Los tres mosqueteros|Les trois mousquetaires|Dumas
Veinte mil leguas de viaje submarino|Vingt mille lieues sous les mers|Verne
La vuelta al mundo en ochenta días|Le tour du monde en quatre-vingts jours|Verne
Viaje al centro de la Tierra|Voyage au centre de la terre|Verne
El nombre de la rosa|Il nome della rosa|Eco
La divina comedia|Divina Commedia|Alighieri
La amiga estupenda|L'amica geniale|Ferrante
El alquimista|O Alquimista|Coelho
Ensayo sobre la ceguera|Ensaio sobre a cegueira|Saramago
El señor de los anillos|The Lord of the Rings|Tolkien
La comunidad del anillo|The Fellowship of the Ring|Tolkien
Las dos torres|The Two Towers|Tolkien
El retorno del rey|The Return of the King|Tolkien
El hobbit|The Hobbit|Tolkien
Juego de tronos|A Game of Thrones|Martin
Choque de reyes|A Clash of Kings|Martin
Tormenta de espadas|A Storm of Swords|Martin
Festín de cuervos|A Feast for Crows|Martin
Danza de dragones|A Dance with Dragons|Martin
El nombre del viento|The Name of the Wind|Rothfuss
El temor de un hombre sabio|The Wise Man's Fear|Rothfuss
El imperio final|Mistborn|Sanderson
El camino de los reyes|The Way of Kings|Sanderson
El código Da Vinci|The Da Vinci Code|Brown
Ángeles y demonios|Angels & Demons|Brown
Los pilares de la Tierra|The Pillars of the Earth|Follett
El resplandor|The Shining|King
Cementerio de animales|Pet Sematary|King
Orgullo y prejuicio|Pride and Prejudice|Austen
Sentido y sensibilidad|Sense and Sensibility|Austen
Cumbres borrascosas|Wuthering Heights|Brontë
Mujercitas|Little Women|Alcott
El retrato de Dorian Gray|The Picture of Dorian Gray|Wilde
Alicia en el país de las maravillas|Alice's Adventures in Wonderland|Carroll
La isla del tesoro|Treasure Island|Stevenson
El extraño caso del doctor Jekyll y el señor Hyde|The Strange Case of Dr. Jekyll and Mr. Hyde|Stevenson
La guerra de los mundos|The War of the Worlds|Wells
La máquina del tiempo|The Time Machine|Wells
El gran Gatsby|The Great Gatsby|Fitzgerald
El viejo y el mar|The Old Man and the Sea|Hemingway
Matar a un ruiseñor|To Kill a Mockingbird|Lee
El guardián entre el centeno|The Catcher in the Rye|Salinger
El señor de las moscas|Lord of the Flies|Golding
La naranja mecánica|A Clockwork Orange|Burgess
El cuento de la criada|The Handmaid's Tale|Atwood
El problema de los tres cuerpos|三体|Liu
Fundación|Foundation|Asimov
Yo, robot|I, Robot|Asimov
Asesinato en el Orient Express|Murder on the Orient Express|Christie
Diez negritos|And Then There Were None|Christie
Los hombres que no amaban a las mujeres|Män som hatar kvinnor|Larsson
Cometas en el cielo|The Kite Runner|Hosseini
Bajo la misma estrella|The Fault in Our Stars|Green
Yo antes de ti|Me Before You|Moyes
Romper el círculo|It Ends With Us|Hoover
Volver a empezar|It Starts with Us|Hoover
Alas de sangre|Fourth Wing|Yarros
Alas de hierro|Iron Flame|Yarros
Una corte de rosas y espinas|A Court of Thorns and Roses|Maas
Crepúsculo|Twilight|Meyer
Luna nueva|New Moon|Meyer
Cincuenta sombras de Grey|Fifty Shades of Grey|James
El corredor del laberinto|The Maze Runner|Dashner
Divergente|Divergent|Roth
Percy Jackson y el ladrón del rayo|The Lightning Thief|Riordan
Diario de Greg|Diary of a Wimpy Kid|Kinney
Charlie y la fábrica de chocolate|Charlie and the Chocolate Factory|Dahl
El león, la bruja y el ropero|The Lion, the Witch and the Wardrobe|Lewis
Las crónicas de Narnia|The Chronicles of Narnia|Lewis
La paciente silenciosa|The Silent Patient|Michaelides
La asistenta|The Housemaid|McFadden
Perdida|Gone Girl|Flynn
La chica del tren|The Girl on the Train|Hawkins
La biblioteca de la medianoche|The Midnight Library|Haig
La canción de Aquiles|The Song of Achilles|Miller
Los siete maridos de Evelyn Hugo|The Seven Husbands of Evelyn Hugo|Reid
Tokio blues|ノルウェイの森|Murakami
Kafka en la orilla|海辺のカフカ|Murakami
Padre rico, padre pobre|Rich Dad, Poor Dad|Kiyosaki
Las 48 leyes del poder|The 48 Laws of Power|Greene
Cómo ganar amigos e influir sobre las personas|How to Win Friends and Influence People|Carnegie
Piense y hágase rico|Think and Grow Rich|Hill
Los 7 hábitos de la gente altamente efectiva|The 7 Habits of Highly Effective People|Covey
La psicología del dinero|The Psychology of Money|Housel
Pensar rápido, pensar despacio|Thinking, Fast and Slow|Kahneman
El poder de los hábitos|The Power of Habit|Duhigg
El poder del ahora|The Power of Now|Tolle
Los cuatro acuerdos|The Four Agreements|Ruiz
El monje que vendió su Ferrari|The Monk Who Sold His Ferrari|Sharma
El club de las 5 de la mañana|The 5 AM Club|Sharma
Quién se ha llevado mi queso|Who Moved My Cheese|Johnson
Breve historia del tiempo|A Brief History of Time|Hawking
El gen egoísta|The Selfish Gene|Dawkins
El arte de la guerra|The Art of War|Sun Tzu
El príncipe|Il principe|Maquiavelo
La ladrona de libros|The Book Thief|Zusak
El niño con el pijama de rayas|The Boy in the Striped Pyjamas|Boyne
La insoportable levedad del ser|Nesnesitelná lehkost bytí|Kundera
Frankenstein|Frankenstein; or, The Modern Prometheus|Shelley
Drácula|Dracula|Stoker
Fahrenheit 451||Bradbury
El psicoanalista|The Analyst|Katzenbach
Siddhartha||Hesse
La odisea|Ὀδύσσεια|Homero
La ilíada|Ἰλιάς|Homero
Romeo y Julieta|Romeo and Juliet|Shakespeare
Moby Dick||Melville
Veinte poemas de amor y una canción desesperada||Neruda
Temporada de huracanes||Melchor
Arráncame la vida||Mastretta
Los renglones torcidos de Dios||Luca de Tena
La vegetariana|채식주의자|Han Kang
Caballo de Troya||Benítez
El mago de Oz|The Wonderful Wizard of Oz|Baum
El libro de la selva|The Jungle Book|Kipling
Libro del desasosiego|Livro do Desassossego|Pessoa
La chica de nieve||Castillo
Culpa mía||Ron
Heartstopper||Oseman
Persépolis||Satrapi`.split("\n").map((l) => { const [es, original, autor] = l.split("|"); return { es, original, autor }; });

// "harry potter 3" → el tercer libro de la saga.
const SAGAS = [["harry potter", "Harry Potter y la piedra filosofal|Harry Potter y la cámara secreta|Harry Potter y el prisionero de Azkaban|Harry Potter y el cáliz de fuego|Harry Potter y la Orden del Fénix|Harry Potter y el misterio del príncipe|Harry Potter y las reliquias de la muerte"], ["juegos hambre", "Los juegos del hambre|En llamas|Sinsajo"], ["senor anillos", "La comunidad del anillo|Las dos torres|El retorno del rey"], ["juego tronos", "Juego de tronos|Choque de reyes|Tormenta de espadas|Festín de cuervos|Danza de dragones"], ["cancion hielo fuego", "Juego de tronos|Choque de reyes|Tormenta de espadas|Festín de cuervos|Danza de dragones"], ["crepusculo", "Crepúsculo|Luna nueva"]].map(([k, t]) => [k.split(" "), t.split("|")]);

/* ---------- texto ---------- */
const RAROS = { "ß": "ss", "ø": "o", "đ": "d", "ł": "l", "æ": "ae", "œ": "oe", "ı": "i", "ð": "d", "þ": "th" };
const MEMO_NOR = new Map();
/** Minúsculas, sin acentos ni puntuación y con espacios simples. */
export function normaliza(s) {
  const o = String(s ?? ""); let r = MEMO_NOR.get(o); if (r !== undefined) return r;
  r = o.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ßøđłæœıðþ]/g, (c) => RAROS[c]).replace(/['’`´]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (MEMO_NOR.size > 6000) MEMO_NOR.clear(); if (o.length < 200) MEMO_NOR.set(o, r); return r;
}
const VACIAS = new Set("el la los las un una unos unas de del al y e o u en que con por para su sus se lo the a an of and in to for on le les des du et il lo gli di da do dos das os as und der die das".split(" "));
const RELLENO = new Set("libro libros novela novelas obra obras autor autora autores escritor escritora escrito escrita titulado titulada llamado llamada busco buscar quiero leer pdf epub gratis completo book novel author by".split(" "));
const lista = (s) => (s ? s.split(" ") : []);
/** Palabras normalizadas; las iniciales sueltas también se juntan ("j k rowling" → j, k, rowling, jk). */
function palabras(s) {
  const t = lista(normaliza(s)), out = [...t]; let ini = "";
  for (const x of [...t, "--"]) { if (x.length === 1 && /[a-z]/.test(x)) ini += x; else { if (ini.length > 1) out.push(ini); ini = ""; } }
  return out;
}
function peso(t) { return VACIAS.has(t) ? 0.12 : RELLENO.has(t) ? 0.2 : t.length < 3 ? 0.7 : 1; }
/** Clave fonética del español (y nombres extranjeros mal oídos): "prinsipito" = "principito", "alende" = "allende". */
const MEMO_FON = new Map();
function fonetica(t) {
  let r = MEMO_FON.get(t); if (r !== undefined) return r;
  r = t.replace(/ph/g, "f").replace(/^ps/, "s").replace(/sch|sh|ch/g, "x").replace(/^h|h(?=[aeiou])/g, "").replace(/^es(?=[bcfklmnpqt])/, "s").replace(/qu(?=[ei])/g, "k").replace(/q/g, "k").replace(/c(?=[eiy])|z|ç/g, "s").replace(/c/g, "k").replace(/g(?=[ei])/g, "j").replace(/gu(?=[ei])/g, "g").replace(/w|v/g, "b").replace(/ll/g, "l").replace(/y/g, "i").replace(/(.)\1+/g, "$1").replace(/th/g, "t").replace(/h/g, "");
  if (MEMO_FON.size > 6000) MEMO_FON.clear(); MEMO_FON.set(t, r); return r;
}
/** Distancia de edición con trasposiciones; deja de contar al pasar de `max`. */
function distancia(a, b, max = 3) {
  const n = a.length, m = b.length; if (Math.abs(n - m) > max) return max + 1;
  let p2 = [], p1 = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const c = [i]; let min = i;
    for (let j = 1; j <= m; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + k);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c[j] = v; if (v < min) min = v;
    }
    if (min > max) return max + 1; p2 = p1; p1 = c;
  }
  return p1[m];
}
/** Parecido entre dos palabras, 0..1. */
const MEMO_SIM = new Map();
function simPalabra(a, b) {
  if (a === b) return 1; if (Math.abs(a.length - b.length) > 3 && !(b.startsWith(a) || a.startsWith(b))) return 0;
  const k = a + "|" + b; let r = MEMO_SIM.get(k); if (r !== undefined) return r;
  r = compara(a, b); if (MEMO_SIM.size > 20000) MEMO_SIM.clear(); MEMO_SIM.set(k, r); return r;
}
function compara(a, b) {
  const L = Math.max(a.length, b.length), l = Math.min(a.length, b.length);
  if (/\d/.test(a) || /\d/.test(b) || l < 3) return 0;
  if (L - l > 3 && !(b.startsWith(a) || a.startsWith(b))) return 0;
  const fa = fonetica(a), fb = fonetica(b);
  if (fa === fb && fa.length > 1) return 0.94;
  // Yeísmo: "yosa" = "llosa", "ayende" = "allende".
  if (/ll/.test(a + "-" + b) && fonetica(a.replace(/ll/g, "y")) === fonetica(b.replace(/ll/g, "y"))) return 0.93;
  let r = 0;
  if (l >= 4 && (b.startsWith(a) || a.startsWith(b))) r = 0.72 + 0.2 * (l / L);
  const max = L >= 9 ? 3 : L >= 6 ? 2 : L >= 4 ? 1 : 0; if (!max) return r;
  const d = Math.min(distancia(a, b, max), distancia(fa, fb, max) + 0.4);
  if (d <= max) r = Math.max(r, 1 - (d * 1.15) / L - (a[0] !== b[0] ? 0.06 : 0) - (d >= 2 ? 0.06 : 0));
  return r;
}
/** Como `mejor`, pero da por buena la palabra conocida que corrige la errata. */
const mejorC = (t, ps) => { const s = mejor(t, ps); if (s === 1) return 1; if (corrige(t).some((c) => ps.includes(c))) return Math.max(s, 0.92); return segura(t).length ? Math.min(s, 0.7) : s; };
const mejor = (t, ps) => { let r = 0; for (const p of ps) { const s = simPalabra(t, p); if (s > r) { r = s; if (r === 1) break; } } return r; };
function trigramas(s) { const t = `  ${s} `, o = new Set(); for (let i = 0; i < t.length - 2; i++) o.add(t.slice(i, i + 3)); return o; }
/** Parecido 0..1 entre dos textos; resiste acentos, erratas y palabras en otro orden. */
export function parecido(a, b) {
  const x = normaliza(a), y = normaliza(b); if (!x || !y) return 0; if (x === y) return 1;
  const px = lista(x), py = lista(y);
  const lado = (p, q) => { let s = 0, w = 0; for (const t of p) { const k = peso(t); w += k; const m = mejor(t, q); s += k * (m >= 0.6 ? m : 0); } return w ? s / w : 0; };
  const u = lado(px, py), v = lado(py, px), f = u + v ? (2 * u * v) / (u + v) : 0;
  const ta = trigramas(px.slice().sort().join(" ")), tb = trigramas(py.slice().sort().join(" ")); let c = 0; ta.forEach((t) => { if (tb.has(t)) c++; });
  const dice = (2 * c) / (ta.size + tb.size), junto = x.replace(/ /g, "") === y.replace(/ /g, "") ? 0.97 : 0;
  return Math.min(0.99, Math.max(f * 0.98, dice, junto));
}

/* ---------- corrección de erratas ---------- */
let VOC = null;
function vocabulario() {
  if (VOC) return VOC;
  const m = new Map(), autores = new Set();
  const pon = (s) => lista(normaliza(s)).forEach((t) => { if (t.length > 2 && !VACIAS.has(t) && /^[a-z0-9]+$/.test(t)) m.set(t, (m.get(t) || 0) + 1); });
  AUTORES.forEach((a) => { pon(a); autores.add(normaliza(a)); }); TITULOS.forEach((t) => { pon(t.es); pon(t.original); pon(t.autor); });
  VOC = { m, por: [...m.keys()].map((t) => [t, fonetica(t)]) }; return VOC;
}
/** Correcciones casi seguras: suenan igual o son palabras largas a una letra de distancia. */
const segura = (t) => corrige(t).filter((c) => !c.startsWith(t) && !t.startsWith(c)).filter((c) => simPalabra(t, c) >= (t.length >= 6 ? 0.83 : 0.93));
/** Palabras conocidas que probablemente quiso escribir (máx. 2). */
const MEMO_COR = new Map();
function corrige(t) { let r = MEMO_COR.get(t); if (!r) { r = busca(t); if (MEMO_COR.size > 500) MEMO_COR.clear(); MEMO_COR.set(t, r); } return r; }
const OIDO = { estiven: "stephen", esteven: "stephen", estifen: "stephen", yein: "jane", yeins: "james", yeims: "james", jorch: "george", yorch: "george", guiliam: "william", uiliam: "william", charls: "charles", maikol: "michael", yon: "john", yul: "jules", jeison: "jason", gabo: "gabriel" };
function busca(t) {
  if (OIDO[t]) return [OIDO[t]];
  const { m, por } = vocabulario(); if (m.has(t) || t.length < 4 || /\d/.test(t)) return [];
  const f = fonetica(t), out = [];
  for (const [v, fv] of por) { if (Math.abs(v.length - t.length) > 3) continue; const s = fv === f ? 0.96 : simPalabra(t, v); if (s >= (t.length < 6 ? 0.76 : t.length < 9 ? 0.7 : 0.62)) out.push([v, s + Math.min(0.02, m.get(v) / 200)]); }
  return out.sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]);
}
/** "harrypotter" → ["harry","potter"] */
function parte(t) {
  if (t.length < 7) return null; const { m } = vocabulario(); if (m.has(t)) return null;
  const ok = (x) => m.has(x) || (x.length >= 2 && VACIAS.has(x));
  for (let i = 2; i <= t.length - 3; i++) { const a = t.slice(0, i), b = t.slice(i); if (ok(a) && ok(b) && (m.has(a) || m.has(b))) return [a, b]; }
  for (let i = 2; i <= t.length - 5; i++) for (let j = i + 1; j <= t.length - 3; j++) { const p = [t.slice(0, i), t.slice(i, j), t.slice(j)]; if (p.every(ok) && p.some((x) => m.has(x))) return p; }
  return null;
}
/** Grafías alternativas de una palabra: letras dobles, s/c/z, b/v, h, y/i/ll, g/j, qu/k… */
function variantes(t, max = 9) {
  if (t.length < 3 || !/^[a-z]+$/.test(t) || vocabulario().m.has(t)) return [t];
  const s = new Set([t, ...corrige(t)]), add = (x) => { if (x.length > 2 && s.size < max) s.add(x); };
  const cada = (re, por) => { for (const m of t.matchAll(re)) add(t.slice(0, m.index) + por(m[0]) + t.slice(m.index + m[0].length)); };
  cada(/([a-z])\1/g, (x) => x[0]);
  cada(/(?<=[aeiou])[ltrsn](?=[aeiouy])/g, (x) => x + x);
  cada(/s(?=[ei])/g, () => "c"); cada(/c(?=[ei])/g, () => "s"); cada(/z/g, () => (/z[ei]/.test(t) ? "c" : "s")); cada(/s(?=[aou]|$)/g, () => "z");
  cada(/b/g, () => "v"); cada(/v/g, () => "b"); cada(/^es(?=[cklmnpqt])/g, () => "s"); cada(/^s(?=i)/g, () => "ps"); cada(/^h/g, () => ""); cada(/^(?=[aeiou])/g, () => "h");
  cada(/i$/g, () => "y"); cada(/y$/g, () => "i"); cada(/ll|y(?=[aeiou])/g, (x) => (x === "ll" ? "y" : "ll"));
  cada(/g(?=[ei])/g, () => "j"); cada(/j(?=[ei])/g, () => "g"); cada(/k/g, () => "c"); cada(/f/g, () => "ph");
  return [...s];
}

/* ---------- mapeo de Open Library (misma forma que la API) ---------- */
const LANG = { spa: "Español", eng: "Inglés", fre: "Francés", ger: "Alemán", ita: "Italiano", por: "Portugués", jpn: "Japonés", rus: "Ruso", chi: "Chino", kor: "Coreano", ara: "Árabe", hin: "Hindi", dut: "Neerlandés", pol: "Polaco", tur: "Turco", swe: "Sueco", cat: "Catalán", gre: "Griego", heb: "Hebreo", lat: "Latín", dan: "Danés", nor: "Noruego", fin: "Finés", cze: "Checo", hun: "Húngaro", rum: "Rumano", ukr: "Ucraniano", per: "Persa", vie: "Vietnamita", tha: "Tailandés", ind: "Indonesio", glg: "Gallego", baq: "Euskera" };
// Open Library solo entiende el código de dos letras en `lang`; con "spa" lo ignora sin avisar.
const DOS = { spa: "es", eng: "en", fre: "fr", ger: "de", ita: "it", por: "pt", jpn: "ja", rus: "ru", chi: "zh", kor: "ko", ara: "ar", hin: "hi", dut: "nl", pol: "pl", tur: "tr", swe: "sv", cat: "ca", gre: "el", heb: "he", lat: "la", dan: "da", nor: "no", fin: "fi", cze: "cs", hun: "hu", rum: "ro", ukr: "uk", per: "fa", vie: "vi", tha: "th", ind: "id", glg: "gl", baq: "eu" };
const GEN = [["Ciencia ficción", ["science fiction", "dystopia", "ciencia ficción"]], ["Fantasía", ["fantasy", "magic", "fantasía"]], ["Misterio y suspenso", ["mystery", "detective", "thriller", "suspense", "crime"]], ["Infantil y juvenil", ["juvenile", "children", "young adult"]], ["Cómic y novela gráfica", ["comic", "graphic novel", "manga"]], ["Poesía", ["poetry", "poems", "poesía"]], ["Historia", ["history", "historia"]], ["Filosofía", ["philosophy", "filosofía"]], ["Biografía", ["biography", "autobiography", "memoir"]], ["Negocios y finanzas", ["finance", "business", "economics", "investing"]], ["Desarrollo personal", ["self-help", "success", "personal development", "habits"]], ["Ciencia", ["science"]], ["Cuento", ["short stories"]], ["Ensayo", ["essays"]], ["Novela", ["fiction", "novel", "literature", "novela"]]];
function genero(subs) { const s = (subs || []).join(" | ").toLowerCase(); for (const [g, k] of GEN) if (k.some((x) => s.includes(x))) return g; return ""; }
const cubierta = (id, t = "M") => (id && id > 0 ? `https://covers.openlibrary.org/b/id/${id}-${t}.jpg` : "");
const anio = (s) => (String(s || "").match(/\b(1[5-9]\d\d|20\d\d)\b/) || [])[1] || "";
function isbn13(v) {
  const s = String(v || "").toUpperCase().replace(/[^0-9X]/g, "");
  if (s.length === 10) { const b = "978" + s.slice(0, 9); let t = 0; for (let i = 0; i < 12; i++) t += Number(b[i]) * (i % 2 ? 3 : 1); return b + ((10 - (t % 10)) % 10); }
  return s.length === 13 ? s : "";
}
function isbn10(i) { if (!/^978\d{10}$/.test(i)) return ""; const b = i.slice(3, 12); let t = 0; for (let k = 0; k < 9; k++) t += Number(b[k]) * (10 - k); const c = (11 - (t % 11)) % 11; return b + (c === 10 ? "X" : c); }
/** Solo es ISBN si la consulta es el número (con guiones, espacios o la palabra "isbn"); "1984" no lo es. */
function isbnDe(q) { const s = String(q || "").trim().replace(/^isbn(?:-1[03])?\s*:?\s*/i, ""); return /^[\d\s\-–.]+[\dxX]$/.test(s) ? isbn13(s) : ""; }
const limpiaTitulo = (t) => String(t || "").replace(/\s+/g, " ").replace(/\s*[([][^)\]]*\b(edition|edici[oó]n)\b[^)\]]*[)\]]/gi, "").replace(/\s+-\s*encuadernado\s*-?\s*$/i, "").replace(/\s*(\.\.\.|…|\s\/|:|;)\s*$/, "").replace(/([^.])\.$/, "$1").trim() || String(t || "");
const esLatino = (s) => !/[^\u0000-\u024f\u1e00-\u1eff\u2010-\u2027\u0300-\u036f]/.test(s || "");
const idiomaDe = (t) => { if (/(^|\s)([ld]['’]\p{L}|(els|amb|dels|i|il|der|die|das|und|não|os)\s)/iu.test(t)) return ""; const p = lista(normaliza(t)); let es = 0, en = 0; p.forEach((x) => { if (/^(el|la|los|las|de|del|y|en|que|un|una|con|por|para|su|al|como|mi|se|sin|no)$/.test(x)) es++; if (/^(the|of|and|to|in|with|for|from|how|is|my|your|on|at|by)$/.test(x)) en++; }); return en > es ? "en" : es > en || /[ñáéíóú¿¡]/i.test(t) ? "es" : ""; };

let CANON = null;
/** Nombre de autor en alfabeto latino: el usual en español si lo conocemos; si no, una variante registrada. */
function nombreAutor(nombre, alternos) {
  if (!nombre || esLatino(nombre)) return nombre || "";
  if (!CANON) { CANON = new Map(); AUTORES.forEach((a) => CANON.set(normaliza(a).split(" ").pop(), a)); }
  const lat = (alternos || []).filter((x) => esLatino(x) && /[a-z]/i.test(x));
  for (const x of lat) for (const t of lista(normaliza(x))) { const c = t.length > 3 && CANON.get(t); if (c && parecido(c, x) > 0.5) return c; }
  return lat.find((x) => /^\p{Lu}\p{Ll}+(\s\p{Lu}[\p{L}.]*)+$/u.test(x)) || lat[0] || nombre;
}
const CAMPOS = "key,title,author_name,author_key,author_alternative_name,first_publish_year,edition_count,readinglog_count,cover_i,number_of_pages_median,subject,language,editions,editions.key,editions.title,editions.subtitle,editions.publisher,editions.isbn,editions.language,editions.publish_date,editions.cover_i";
const claveTitulo = (t) => { const p = lista(normaliza(t)).filter((x) => !VACIAS.has(x)); return (p.length ? p : lista(normaliza(t))).sort().join(" "); };
let DIC = null;
function diccionario() { if (!DIC) { DIC = new Map(); TITULOS.forEach((t) => { if (t.original) DIC.set(claveTitulo(t.original), t); }); } return DIC; }
let CANT = null;
/** Clave de título → forma bien escrita en español ("HABITOS ATOMICOS" → "Hábitos atómicos"). */
function canonico() { if (!CANT) { CANT = new Map(); TITULOS.forEach((t) => { if (claveTitulo(t.es).includes(" ")) CANT.set(claveTitulo(t.es), t.es); }); } return CANT; }
/** Documento de Open Library → { obra (forma pública), datos internos para ordenar }. */
function prepara(w, pref, i) {
  const e = (w.editions?.docs || [])[0] || {}, alt = w.author_alternative_name || [];
  const vistos = new Set(), autores = (w.author_name || []).map((a) => nombreAutor(a, alt)).filter((a) => { const k = normaliza(a); if (!k || vistos.has(k)) return false; vistos.add(k); return true; });
  const orig = limpiaTitulo(w.title); let titulo = limpiaTitulo(e.title || w.title);
  const par = titulo.match(/^(.{3,}?)\s*\((.+)\)$/); if (par && parecido(par[2], orig) > 0.85) titulo = par[1];
  const caras = titulo.split(/\s*\/\s*/); if (caras.length === 2 && !orig.includes("/")) { const k = caras.findIndex((c) => idiomaDe(c) === pref); if (k >= 0 && caras[0].length > 2 && idiomaDe(caras[1 - k]) !== pref) titulo = caras[k]; }
  if (pref === "es" && w.title) {
    // La edición viene marcada en español pero con el título en otro idioma: manda el título que sí está en español.
    const dic = diccionario().get(claveTitulo(orig)), enEsp = (e.language || []).includes("spa");
    // …o con el nombre de otro libro de la saga ("El señor de los anillos" para «Las dos torres»).
    const otro = dic && TITULOS.some((t) => t !== dic && claveTitulo(t.es) === claveTitulo(titulo));
    if (dic && (otro || (enEsp && (idiomaDe(titulo) !== "es" || diccionario().has(claveTitulo(titulo))))) && parecido(titulo, dic.es) < 0.72 && autores.some((a) => mejor(lista(normaliza(dic.autor)).pop(), lista(normaliza(a))) > 0.8)) titulo = dic.es;
    else if (idiomaDe(titulo) !== "es" && idiomaDe(orig) === "es") titulo = orig;
  }
  if (!esLatino(titulo) && esLatino(orig)) titulo = orig;
  if (pref === "es") { const c = canonico().get(claveTitulo(titulo)); if (c && lista(normaliza(titulo)).length <= lista(normaliza(c)).length + 2) titulo = c; }
  if (titulo.length > 4 && titulo === titulo.toUpperCase() && /\p{L}{4}/u.test(titulo)) titulo = titulo[0] + titulo.slice(1).toLowerCase();
  // La obra lleva su nombre usual aunque la edición elegida sea un tomo o venga mal escrita.
  const tituloEd = titulo; if (pref === "es") { const d = diccionario().get(claveTitulo(orig)), p = lista(normaliza(titulo)); if (d && p.length > lista(normaliza(d.es)).length && lista(normaliza(d.es)).every((t) => VACIAS.has(t) || mejor(t, p) > 0.8)) titulo = d.es; }
  const isbns = e.isbn || [], isbn = isbn13(isbns.find((x) => isbn13(x)) || "");
  const idioma = (e.language || []).map((c) => LANG[c]).filter(Boolean)[0] || "", paginas = w.number_of_pages_median || 0, id = String(w.key || "").split("/").pop();
  const obra = {
    tipo: "obra", ol_work: id, titulo, tituloOriginal: orig && normaliza(orig) !== normaliza(titulo) ? orig : "", autor: autores.slice(0, 2).join(", "), anioOriginal: w.first_publish_year || "",
    ediciones: w.edition_count || 0, paginas, genero: genero(w.subject), portada: cubierta(e.cover_i) || cubierta(w.cover_i),
    edicion: { ol_edition: String(e.key || "").split("/").pop(), ol_work: id, titulo: tituloEd, subtitulo: e.subtitle || "", autor: "", editorial: (e.publisher || [])[0] || "", anio: anio(e.publish_date), edicion: "", paginas, isbn, idioma, portada: cubierta(e.cover_i, "M"), portadaG: cubierta(e.cover_i, "L") },
    idiomas: (w.language || []).length,
  };
  return { obra, i, pref, autores, alt, claves: w.author_key || [], idiomas: w.language || [], leido: (w.readinglog_count || 0) + 5 * (w.edition_count || 0), pt: palabras(titulo), po: palabras(orig), pe: palabras(e.title || ""), pa: autores.flatMap(palabras) };
}

/* ---------- puntuación ---------- */
const DERIVADO = /\b(resumen|resumo|summary|summaries|analisis|analysis|study guide|guia de (lectura|estudio)|sparknotes|cliffs ?notes|workbook|(cuaderno|libro) de (trabajo|ejercicios|actividades)|journal$|companion (to|workbook)|puntos clave|conversation starters|trivia|coloring|colorear|planner|box set|collection set|books? set|adaptation|adaptacion|unofficial|no oficial|lesson plans?|teachers? guide|critical (essays|study)|criticism)\b/;
const popular = (x) => Math.min(1, Math.log10(1 + x.leido) / 4.7);
/** Llena x.cob (cuánto de la consulta aparece), x.cobAutor, x.cobTitulo y x.nota. */
function puntua(x, ps, alias, langs, claves = []) {
  let w = 0, s = 0, sa = 0, st = 0; const deAutor = new Set(), deTit = new Set();
  const altos = () => (x._alt ??= [...new Set(x.alt.slice(0, 80).flatMap((a) => (esLatino(a) || !/^[a-z ]+$/.test(ps.join(" ")) ? palabras(a) : [])))]);
  const mide = (conAlt) => {
    w = s = sa = st = 0; deAutor.clear(); deTit.clear();
    const pa = conAlt ? [...x.pa, ...altos()] : x.pa;
    for (const t of ps) { const k = peso(t), a = mejorC(t, pa), b = Math.max(mejorC(t, x.pt), mejorC(t, x.po), mejorC(t, x.pe) * 0.98); w += k; sa += k * a; st += k * b; s += k * Math.max(a, b); if (a > b) deAutor.add(t); else if (b > 0.6) deTit.add(t); }
  };
  mide(false); if (w && s / w < 0.9 && x.alt.length) mide(true);
  x.cob = w ? s / w : 0; x.cobAutor = w ? sa / w : 0; x.cobTitulo = w ? st / w : 0;
  const texto = normaliza(x.obra.titulo + " " + x.obra.tituloOriginal), qt = ps.join("");
  if (qt.length > 6 && x.cob < 0.95 && (x.pt.join("").includes(qt) || x.po.join("").includes(qt))) x.cob = x.cobTitulo = 0.95;
  // ¿Qué tanto del título cubre la consulta? "it" debe preferir «It» a «It Ends with Us».
  const cubre = (p) => { let a = 0, b = 0; for (const t of p) { const k = peso(t); b += k; if (mejor(t, ps) > 0.7) a += k; } return b ? a / b : 0; };
  const tit = deTit.size ? Math.max(cubre(x.pt), cubre(x.po)) : 0;
  x.exacto = tit; x.derivado = DERIVADO.test(texto) && !DERIVADO.test(ps.join(" "));
  if (alias) { const k = claveTitulo(alias.original || alias.es); if (claveTitulo(x.obra.tituloOriginal || x.obra.titulo) === k || parecido(x.obra.titulo, alias.es) > 0.86) { if (!x.derivado && mejor(lista(normaliza(alias.autor)).pop(), x.pa) > 0.8) { x.cob = Math.max(x.cob, 0.98); x.exacto = 1; } } }
  // Un libro sobre el autor ("J. K. Rowling", biografía) no debe tapar los libros del autor.
  const sobre = x.cobTitulo > 0.85 && x.pa.length && x.cobAutor < 0.4 && ps.some((t) => peso(t) === 1) && x.leido < 400 && x.obra.ediciones < 20 ? 0.06 : 0;
  x.nota = x.cob + 0.16 * tit + 0.32 * popular(x) - (x.derivado ? 0.4 : 0) - (x.pa.length ? 0 : 0.12) - sobre - 0.03 * Math.min(1, x.i / POR_PAGINA) + (langs && x.idiomas.includes(langs) ? 0.12 : 0) + (x.pref === "es" && x.idiomas.includes("spa") ? 0.05 : 0) + (x.obra.portada ? 0.03 : 0);
  // Si la consulta es un autor, mandan sus libros por lectura; los que solo llevan su nombre en el título van detrás.
  if (claves.length) x.nota += x.claves.some((k) => claves.includes(k)) ? 0.35 - 0.16 * tit : -0.1;
  return x;
}
const casiIgual = (a, b) => { const p = claveTitulo(a).split(" "), q = claveTitulo(b).split(" "); return p.length === q.length && p.every((t) => q.some((u) => (t.length < 4 ? t === u : simPalabra(t, u) >= 0.8))); };
/** Junta obras repetidas: mismo título (o traducción suelta) y mismo autor. Se queda la más leída. */
function funde(xs) {
  const out = [], idx = new Map();
  const mismoAutor = (a, b) => !a.pa.length || !b.pa.length || a.claves.some((k) => b.claves.includes(k)) || a.pa.some((t) => t.length > 3 && b.pa.some((u) => simPalabra(t, u) > 0.85));
  for (const x of xs.slice().sort((a, b) => b.leido - a.leido)) {
    const t = claveTitulo(x.obra.titulo), o = claveTitulo(x.obra.tituloOriginal || x.obra.titulo); let base = null;
    for (const k of new Set([t, o])) for (const y of idx.get(k) || []) if (!base && mismoAutor(x, y.x) && (y.o === o || t === o || y.t === y.o)) base = y.x;
    if (!base && x.obra.ediciones <= 3 && !x.derivado) base = out.find((y) => y.leido > x.leido * 3 && x.claves.some((k) => y.claves.includes(k)) && [y.obra.titulo, y.obra.tituloOriginal].some((v) => v && [x.obra.titulo, x.obra.tituloOriginal].some((u) => u && casiIgual(u, v)))) || null;
    if (base) { if (base !== x && base.obra.ol_work !== x.obra.ol_work) (base.otras = base.otras || []).push(x.obra.ol_work); base.nota = Math.max(base.nota, x.derivado ? 0 : Math.min(x.nota, base.nota + 0.1)); if (!base.obra.portada) base.obra.portada = x.obra.portada; continue; }
    out.push(x); for (const k of new Set([t, o])) idx.set(k, [...(idx.get(k) || []), { x, t, o }]);
  }
  return out.sort((a, b) => b.nota - a.nota);
}

/* ---------- consultas conocidas ---------- */
/** Título famoso al que apunta la consulta, aunque traiga erratas o vaya en otro idioma. */
function aliasDe(ps) {
  const num = ps.length > 1 && /^[1-9]$/.test(ps[ps.length - 1]) ? Number(ps[ps.length - 1]) : 0;
  if (num) { const p = ps.slice(0, -1).filter((t) => !VACIAS.has(t) && !/^(tomo|parte|vol|volumen|saga|numero)$/.test(t)), g = SAGAS.find(([k]) => k.length === p.length && k.every((t) => mejor(t, p) > 0.75)), es = g?.[1][num - 1], t = es && TITULOS.find((x) => x.es === es); if (t) return { ...t, n: 1 }; }
  const util = ps.filter((t) => peso(t) >= 0.7); if (!util.length) return null; let m = null, mn = 0;
  for (const t of TITULOS) for (const pt of (t.pt ??= [t.es, t.original].filter(Boolean).map((x) => lista(normaliza(x))))) {
    const pa = (t.pa ??= lista(normaliza(t.autor))); let a = 0, w = 0, b = 0, v = 0, hay = 0;
    for (const x of ps) { const k = peso(x); w += k; const p = mejor(x, pt), q = mejor(x, pa); if (p > 0.7 && k >= 0.7) hay++; a += k * Math.max(p, q); }
    if (!hay) continue;
    for (const x of pt) { const k = peso(x); v += k; const p = mejor(x, ps); b += k * (p > 0.6 ? p : 0); }
    const n = (a / w) * 0.6 + (b / v) * 0.4; if (n > mn) { mn = n; m = t; }
  }
  return mn >= 0.86 ? { ...m, n: mn } : null;
}
/** Autor conocido mal escrito de corrido: "stefani meyer" → ["stephenie","meyer"]. */
function autorDe(ps) {
  const util = ps.filter((t) => peso(t) >= 0.7); if (util.length < 2 || util.length > 4) return null; let m = null, mn = 0.8;
  for (const a of AUTORES) {
    const pa = lista(normaliza(a)); if (!util.some((t) => pa.some((u) => u[0] === t[0] && u.at(-1) === t.at(-1)) || pa.some((u) => u.slice(0, 2) === t.slice(0, 2)))) continue; let s = 0, ancla = false, ok = true; const p = [];
    for (const t of util) { let b = "", bs = 0; for (const u of pa) { const v = simPalabra(t, u); if (v > bs) { bs = v; b = u; } } if (bs < 0.58) { ok = false; break; } if (bs >= 0.92) ancla = true; s += bs; p.push(b); }
    if (ok && ancla && s / util.length > mn && new Set(p).size === p.length) { mn = s / util.length; m = p; }
  }
  return m && mn < 1 ? m : null;
}
const limpiaQ = (q) => String(q || "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}'’ ]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
/** Quita muletillas: "novela de …", "… del autor …", "libro … pdf". */
function sinRelleno(ps) {
  if (!ps.some((t) => RELLENO.has(t))) return ps;
  const out = []; ps.forEach((t, i) => { if (RELLENO.has(t)) return; if (/^(de|del|la|el|por|que|un|una|llama|se)$/.test(t) && (i === 0 || RELLENO.has(ps[i - 1]) || (out.length === 0 && ps.slice(0, i).some((x) => RELLENO.has(x))))) return; out.push(t); });
  return out.length && out.some((t) => !VACIAS.has(t)) ? out : ps;
}
// Si la palabra suena igual que una conocida ("servantes"), se busca solo la conocida: tal cual ya se intentó.
const grupo = (t) => { const c = corrige(t).filter((x) => simPalabra(x, t) >= 0.93), v = c.length ? c : variantes(t); if (/^[od][b-df-hj-np-tv-z]/.test(t) && t.length > 5 && !c.length) v.push(`"${t[0]} ${t.slice(1)}"`); // ofarrell → O'Farrell
  return v.length > 1 ? `(${v.join(" OR ")})` : v[0]; };

/* ---------- búsqueda ---------- */
/**
 * Busca libros aunque la consulta traiga erratas, palabras de más, otro orden u otro idioma.
 * Devuelve obras con la misma forma que buscarOL(); si juntó obras repetidas, `otras_obras` trae sus ids.
 * `info` (opcional) recibe { peticiones, fallos, pasos }: si no hay resultados y fallos > 0, la fuente no respondió.
 */
export async function buscarLibros({ q = "", lang = "", page = 1, subject = "" } = {}, { fx, info = {} } = {}) {
  info.peticiones = 0; info.fallos = 0; info.pasos = [];
  const pag = Math.max(1, Math.floor(Number(page)) || 1), limpio = limpiaQ(q), idi = DOS[lang] ? lang : "";
  const pref = idi ? DOS[idi] : idiomaDe(limpio) === "en" ? "en" : "es";
  const filtro = (subject ? ` subject:${String(subject).replace(/[^\p{L}\p{N}_-]+/gu, "_")}` : "") + (idi ? ` language:${idi}` : "");
  const inicio = Date.now();
  const pide = async (url) => {
    if (info.peticiones >= TOPE_PETICIONES || Date.now() - inicio > PLAZO_MS) return null; info.peticiones++; let reloj;
    try { return await Promise.race([Promise.resolve(fx(url, {}, TTL)), new Promise((_, no) => { reloj = setTimeout(() => no(new Error("lento")), ESPERA_MS); })]); } catch { info.fallos++; return null; } finally { clearTimeout(reloj); }
  };
  const obras = async (plan, p = 1) => {
    const u = new URLSearchParams({ q: plan.q, limit: String(POR_PAGINA), page: String(p), fields: CAMPOS, lang: pref }); if (plan.sort) u.set("sort", plan.sort);
    let d = await pide(`${OL}/search.json?${u}`);
    // Lo caro para Open Library es elegir la edición de cada obra; si no llegó a tiempo, se repite sin ese dato.
    if (!d) { u.set("fields", CAMPOS.replace(/,editions.*$/, "")); d = await pide(`${OL}/search.json?${u}`); }
    info.pasos.push(`${plan.n}:${d ? d.numFound ?? (d.docs || []).length : "x"}`);
    return (Array.isArray(d?.docs) ? d.docs : []).filter((w) => w && w.key && w.title).map((w, i) => { try { return prepara(w, pref, i); } catch { return null; } }).filter(Boolean);
  };
  const salida = (xs) => xs.map((x) => (x.otras?.length ? { ...x.obra, otras_obras: x.otras.slice(0, 12) } : x.obra));

  const isbn = isbnDe(q);
  if (isbn) return pag > 1 ? [] : salida(await obras({ n: "isbn", q: `isbn:(${[isbn, isbn10(isbn)].filter(Boolean).join(" OR ")})` }));
  if (!limpio) return filtro ? salida(await obras({ n: "tema", q: filtro.trim(), sort: "readinglog" }, pag)) : [];

  const crudas = lista(normaliza(limpio)), ps = sinRelleno(crudas), alias = aliasDe(ps), autorB = alias ? null : autorDe(ps);
  const todas = new Map(); let plan = null, clavesAutor = [];
  const suma = (xs) => { for (const x of xs) { const id = x.obra.ol_work, y = todas.get(id); if (!y || y.i > x.i) todas.set(id, x); } };
  const orden = () => funde([...todas.values()].map((x) => { delete x.otras; puntua(x, ps, alias, idi, clavesAutor); if (autorB && x.cobAutor < 0.97) { const { cob, cobAutor, cobTitulo, exacto, nota } = x; if (puntua(x, autorB, null, idi, clavesAutor).nota <= nota) Object.assign(x, { cob, cobAutor, cobTitulo, exacto, nota }); } return x; }));
  /** ¿El primer resultado convence? Cubre la consulta, no es un resumen ajeno y alguien lo lee (o coincide exacto). */
  const convence = (xs) => {
    const x = xs[0]; if (!x || x.derivado || x.cob < 0.86) return false;
    const suyas = [...x.pt, ...x.po, ...x.pa], tiene = (c) => suyas.some((u) => c.some((v) => v === u || fonetica(v) === fonetica(u))); if (ps.some((t) => { const c = corrige(t); return c.length && !suyas.includes(t) && !tiene(c) && !suyas.some((u) => autorB?.includes(u)); })) return false;
    // Coincide con algo poco leído, pero suena a algo muy conocido ("tolkin", "frankestein"): vale la pena mirar.
    if (popular(x) < 0.6 && ps.some((t) => { const c = segura(t); const yi = (v) => v.replace(/y/g, "i"); return c.length && !suyas.some((u) => c.some((v) => yi(v) === yi(u))); })) return false;
    if (alias && !xs.slice(0, 3).some((y) => y.exacto === 1 && y.cob >= 0.93)) return false;
    return popular(x) >= 0.3 || (x.cob > 0.97 && (x.exacto > 0.9 || xs.filter((y) => y.cob > 0.97 && !y.derivado).length >= 3));
  };
  const intenta = async (p) => { const antes = todas.size; suma(await obras(p)); const r = orden(); if (!plan && todas.size > antes) plan = p; if (convence(r)) { plan = p; return true; } return false; };

  // 1. Tal cual. Open Library rechaza consultas de menos de 3 letras, salvo con campo.
  const corta = limpio.replace(/\s/g, "").length < 3;
  let bien = await intenta({ n: "directa", q: (corta ? `title:${limpio}` : limpio) + filtro });
  if (!bien && info.fallos >= 2 && !todas.size) return []; // Open Library no responde: no tiene caso insistir.
  // 2. Sin muletillas ("libro de stephen king it").
  if (!bien && ps.length < crudas.length) bien = await intenta({ n: "sin-relleno", q: (ps.join("").length < 3 ? `title:${ps.join(" ")}` : ps.join(" ")) + filtro });
  // 3. Título famoso reconocido: se pide por su registro; si no, cada palabra con sus grafías posibles.
  if (!bien && alias) {
    const tit = (v) => { const p = lista(limpiaQ(v).toLowerCase()).filter((x) => !VACIAS.has(normaliza(x)) && normaliza(x).length > 1); return p.length ? `title:(${p.join(" ")})` : ""; };
    const ts = [...new Set([tit(alias.original), tit(alias.es)])].filter(Boolean), a = lista(normaliza(alias.autor)).pop();
    bien = await intenta({ n: "conocido", q: `${ts.length > 1 ? `(${ts.join(" OR ")})` : ts[0]}${esLatino(alias.original) ? ` author:${a}` : ""}` });
  }
  const utiles = ps.flatMap((t) => parte(t) || [t]).filter((t) => !VACIAS.has(t)), base = utiles.length ? utiles : ps;
  const abierta = autorB ? autorB.join(" ") : base.map(grupo).join(" ");
  if (!bien && abierta !== limpio.toLowerCase()) bien = await intenta({ n: "grafias", q: abierta });
  // 4. Autor con erratas y, a la vez, consulta con una palabra menos.
  if (!bien) {
    const cortas = base.length >= 3 ? base.slice(0, 7).map((_, k) => `(${base.slice(0, 7).filter((__, j) => j !== k).map((t) => { const c = corrige(t); return c.length ? `(${[t, ...c].join(" OR ")})` : t; }).join(" ")})`).join(" OR ")
      : base.map((_, k) => base.map((t, j) => (j === k && t.length > 4 && !/\d/.test(t) ? t.slice(0, Math.max(4, t.length - 3)) + "*" : grupo(t))).join(" ")).map((x) => `(${x})`).join(" OR ");
    const [aut] = await Promise.all([
      base.length <= 4 ? pide(`${OL}/search/authors.json?${new URLSearchParams({ q: abierta, limit: "8" })}`) : null,
      intenta({ n: "reducida", q: cortas }).then((r) => { bien = r; }),
    ]);
    const cand = (Array.isArray(aut?.docs) ? aut.docs : []).filter((a) => a?.key && a.work_count > 0).map((a) => { const pa = [...palabras(a.name), ...(a.alternate_names || []).slice(0, 80).flatMap(palabras)]; let s = 0, w = 0; ps.forEach((t) => { const k = peso(t); w += k; s += k * mejor(t, pa); }); return { k: String(a.key).split("/").pop(), cob: s / w, pop: Math.log10(1 + (a.work_count || 0) + 5 * (a.ratings_count || 0)) }; }).filter((a) => a.cob >= 0.8).sort((a, b) => b.cob * 2 + b.pop - a.cob * 2 - a.pop);
    if (aut) info.pasos.push(`autores:${cand.length}`);
    if (cand[0] && !bien) clavesAutor = [cand[0].k];
  }
  // 5. La consulta es un autor: sus libros, del más leído al menos leído.
  let r = orden();
  const porAutor = new Map(); let fuerzaTitulo = 0;
  for (const x of r) {
    if (x.cobAutor >= 0.86) { const js = x.claves.length === 1 ? [0] : x.claves.map((_, j) => j).filter((j) => { const p = palabras(x.autores[j] || ""); return [ps, autorB].some((l) => l?.every((t) => peso(t) < 0.7 || mejorC(t, p) > 0.8)); }); if (js.length) { const k = x.claves[js[0]], y = porAutor.get(k) || { n: 0, pop: 0 }; y.n++; y.pop += x.leido; porAutor.set(k, y); } }
    if (x.cobTitulo >= 0.86 && x.exacto > 0.6 && !x.derivado && x.cobAutor < 0.86) fuerzaTitulo = Math.max(fuerzaTitulo, x.leido);
  }
  const autores = [...porAutor].sort((a, b) => b[1].pop - a[1].pop);
  if (autores[0] && autores[0][1].pop > fuerzaTitulo) clavesAutor = autores.filter(([, v]) => v.pop > autores[0][1].pop * 0.5).slice(0, 2).map((a) => a[0]);
  if (clavesAutor.length) {
    const p = { n: "autor", q: `author_key:(${clavesAutor.join(" OR ")})${filtro}`, sort: "readinglog" }, xs = await obras(p);
    if (xs.length) { suma(xs); plan = p; r = orden(); }
  }
  if (pag > 1) return plan ? (info.peticiones = Math.min(info.peticiones, TOPE_PETICIONES - 1), salida(funde((await obras(plan, pag)).map((x) => puntua(x, ps, alias, idi, clavesAutor))))) : [];
  // Fuera lo que casi no tiene que ver, si ya hay algo bueno.
  const piso = r[0] ? Math.min(0.6, r[0].cob * 0.62) : 0;
  return salida(r.filter((x) => x.cob >= piso).slice(0, 40));
}

/* ---------- todas las ediciones ---------- */
/**
 * Todas las ediciones crudas de una obra (máx. 1000). Open Library da 50 por omisión y admite `limit` hasta 1000;
 * se piden páginas de 250 para que una caída no se lleve todo. `parcial` avisa si faltó alguna página.
 */
export async function todasLasEdiciones(workId, { fx, tope = 1000, porPagina = 250 } = {}) {
  const id = String(workId || "").split("/").pop(); if (!/^OL\d+W$/.test(id)) return { total: 0, entries: [] };
  const pide = async (off) => { const u = `${OL}/works/${id}/editions.json?limit=${porPagina}${off ? `&offset=${off}` : ""}`; for (let k = 0; k < 2; k++) { try { const d = await fx(u, {}, 86400); if (Array.isArray(d?.entries)) return d; } catch {} } return null; };
  const uno = await pide(0); let total = Number(uno?.size) || uno?.entries.length || 0, fallo = !uno;
  const offs = []; for (let o = porPagina; o < Math.min(uno ? total : porPagina * 2, tope); o += porPagina) offs.push(o);
  const resto = await Promise.all(offs.map(pide)), vistos = new Set(), entries = [];
  for (const d of [uno, ...resto]) {
    if (!d) { fallo = true; continue; } total = Math.max(total, Number(d.size) || 0);
    for (const e of d.entries) { const k = e?.key || JSON.stringify(e); if (e && !vistos.has(k) && entries.length < tope) { vistos.add(k); entries.push(e); } }
  }
  return { total: Math.max(total, entries.length), entries, ...(fallo ? { parcial: true } : {}) };
}

/* ---------- catálogo propio, en memoria ---------- */
/** Ids de `libros` ({ id, titulo, autor, titulo_original, isbn, genero }) que coinciden con la consulta, del mejor al peor. */
export function buscarEnCatalogo(q, libros) {
  const nq = normaliza(q); if (!nq || !Array.isArray(libros)) return [];
  const dig = String(q).replace(/[^0-9xX]/g, "").toUpperCase(), qi = isbnDe(q), soloNum = /^[\d\s\-–.xX]+$/.test(String(q).trim());
  const crudas = lista(nq), ps = sinRelleno(crudas), alias = aliasDe(ps), pegada = nq.replace(/ /g, "");
  const consultas = [ps]; if (ps.length < crudas.length) consultas.push(crudas);
  if (alias) for (const t of [alias.es, alias.original]) if (t && parecido(t, ps.join(" ")) < 0.9) consultas.push(lista(normaliza(t)));
  const out = [];
  for (const L of libros) {
    if (!L || L.id == null) continue; const isbn = String(L.isbn || "").replace(/[^0-9X]/gi, "").toUpperCase();
    if (isbn && ((qi && isbn13(isbn) === qi) || (soloNum && dig.length >= 6 && isbn.includes(dig)))) { out.push([L.id, 3, 1]); continue; }
    const tits = [L.titulo, L.titulo_original ?? L.tituloOriginal].filter(Boolean), pt = tits.flatMap(palabras), pa = palabras(L.autor), pg = palabras(L.genero); let nota = 0, firme = 0;
    consultas.forEach((c, k) => {
      let s = 0, w = 0, peor = 1; const ult = c.length - 1, ve = k && c !== crudas ? mejor : mejorC;
      c.forEach((t, j) => {
        const v = peso(t); let m = Math.max(ve(t, pt), ve(t, pa) * 0.98, mejor(t, pg) * 0.8);
        // Mientras escribe: la última palabra puede ir a medias ("harr" → Harry).
        if (m < 0.9 && j === ult && t.length >= 2 && [...pt, ...pa].some((p) => p.length > t.length && p.startsWith(t))) m = 0.9;
        if (v >= 0.7) peor = Math.min(peor, m); w += v; s += v * m;
      });
      let n = w ? s / w : 0; const utiles = c.filter((t) => peso(t) >= 0.7).length;
      if (peor < 0.68 && !(utiles >= 3 && n >= 0.72)) n = 0;
      if (n) { const mt = Math.max(...tits.map((t) => parecido(t, c.join(" "))), 0); n += 0.35 * mt; if (k && c !== crudas) n -= 0.05; }
      if (n > nota) nota = n; if (n && peor > firme) firme = peor;
    });
    if (nota < 0.9 && pegada.length >= 4 && [...tits, L.autor].some((t) => { const x = normaliza(t); return x.includes(nq) || (pegada.length >= 7 && x.replace(/ /g, "").includes(pegada)); })) nota = firme = 1;
    if (nota >= 0.7) out.push([L.id, nota, firme]);
  }
  // Con coincidencias exactas a la vista, sobran las parecidas ("martian" no es "Martin").
  const claro = out.some((x) => x[2] >= 0.97); return out.filter((x) => !claro || x[2] >= 0.86).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
