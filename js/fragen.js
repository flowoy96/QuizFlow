// Startpaket. Wird nur beim allerersten Start übernommen; danach gilt, was im Editor steht.
// s = Schwierigkeit: 1 leicht, 2 mittel, 3 schwer
(function (root) {
  const schaetz = [
    [1, 'Wie viele Türchen haben alle Adventskalender einer 7-köpfigen Familie zusammen, wenn jeder einen mit 24 Türchen hat?', '168'],
    [1, 'Wie viele Tasten hat ein normales Klavier?', '88'],
    [1, 'Wie viele Zähne hat ein erwachsener Mensch mit allen Weisheitszähnen?', '32'],
    [1, 'Wie viele Minuten hat ein ganzer Tag?', '1.440'],
    [1, 'Wie viele Felder hat ein Schachbrett?', '64'],
    [1, 'Wie viele Noppen hat ein klassischer Lego-Stein mit 2 mal 4?', '8'],
    [2, 'Wie hoch ist der Eiffelturm mit Antenne, in Metern?', 'etwa 330 Meter'],
    [2, 'Wie hoch ist die Zugspitze, in Metern?', '2.962 Meter'],
    [2, 'Wie viele Knochen hat ein erwachsener Mensch?', 'etwa 206'],
    [2, 'In welchem Jahr fiel die Berliner Mauer?', '1989'],
    [2, 'Wie hoch ist der Kölner Dom, in Metern?', 'etwa 157 Meter'],
    [2, 'In welchem Jahr betrat der erste Mensch den Mond?', '1969'],
    [2, 'Wie viele Stufen führen auf den Südturm des Kölner Doms?', '533'],
    [2, 'Wie viele Länder gehören zur Europäischen Union?', '27'],
    [3, 'Wie lang ist der Rhein, in Kilometern?', 'etwa 1.230 Kilometer'],
    [3, 'Wie weit ist der Mond im Mittel von der Erde entfernt, in Kilometern?', 'etwa 384.400 Kilometer'],
    [3, 'In welchem Jahr erfand Carl Benz seinen Motorwagen (Patentanmeldung)?', '1886'],
    [3, 'Wie viele Sekunden hat eine Woche?', '604.800'],
    [3, 'Wie lang ist ein Marathon, in Metern?', '42.195 Meter'],
    [3, 'Wie tief ist der Bodensee an seiner tiefsten Stelle, in Metern?', 'etwa 251 Meter'],
  ];
  const weihnachten = [
    [1, 'Wie heißt das Rentier mit der roten Nase?', 'Rudolph'],
    [1, 'Wie viele Kerzen hat ein klassischer Adventskranz für die vier Sonntage?', 'Vier'],
    [1, 'An welchem Tag stellen Kinder ihre Stiefel für den Nikolaus vor die Tür?', 'Am Abend des 5. Dezember'],
    [1, 'Was hängt man traditionell auf, um sich darunter zu küssen?', 'Einen Mistelzweig'],
    [1, 'In welcher Stadt wurde Jesus laut der Weihnachtsgeschichte geboren?', 'Bethlehem'],
    [2, 'Wie heißen die Heiligen Drei Könige?', 'Caspar, Melchior und Balthasar'],
    [2, 'Was brachten die drei Weisen dem Kind mit?', 'Gold, Weihrauch und Myrrhe'],
    [2, 'Aus welcher Stadt kommt der berühmte Christstollen mit eigenem Stollenfest?', 'Dresden'],
    [2, 'Wie heißt der geizige alte Mann in Dickens’ Weihnachtsgeschichte?', 'Ebenezer Scrooge'],
    [2, 'Wie heißt der Junge, den seine Familie in „Kevin – Allein zu Haus“ vergisst, mit Nachnamen?', 'McCallister'],
    [2, 'Welche Stadt ist für ihren Christkindlesmarkt und ihre Lebkuchen bekannt?', 'Nürnberg'],
    [3, 'In welchem Land entstand das Lied „Stille Nacht, heilige Nacht“?', 'In Österreich'],
    [3, 'Von welchem Komponisten stammt das Ballett „Der Nussknacker“?', 'Peter Tschaikowsky'],
    [3, 'Wer schrieb die Musik zum „Weihnachtsoratorium“?', 'Johann Sebastian Bach'],
    [3, 'An welchem Tag ist Dreikönig?', 'Am 6. Januar'],
  ];
  const aktion = [
    [1, 'Pantomime', 'Schneemann bauen'],
    [1, 'Pantomime', 'Geschenk auspacken'],
    [1, 'Zeichnen', 'Tannenbaum mit Geschenken'],
    [1, 'Zeichnen', 'Rentier'],
    [1, 'Summen', 'Jingle Bells'],
    [1, 'Summen', 'O Tannenbaum'],
    [2, 'Pantomime', 'Schlittschuh laufen'],
    [2, 'Pantomime', 'Plätzchen backen'],
    [2, 'Zeichnen', 'Feuerwerk über einer Stadt'],
    [2, 'Summen', 'Kling, Glöckchen, klingelingeling'],
    [2, 'Summen', 'Alle Jahre wieder'],
    [3, 'Pantomime', 'Bleigießen'],
    [3, 'Zeichnen', 'Weihnachtsstress'],
    [3, 'Zeichnen', 'Guter Vorsatz'],
    [3, 'Summen', 'Last Christmas'],
  ];
  const platzhalter = [
    'Jahresrückblick: Wohin ging 2026 unser schönster Ausflug?',
    'Jahresrückblick: Wer hatte 2026 etwas Großes zu feiern, und was?',
    'Jahresrückblick: Was ging 2026 bei uns kaputt?',
    'Jahresrückblick: Welcher Satz fiel 2026 am häufigsten am Esstisch?',
  ];

  // Seit dem 27.12. dazugekommen. Neue Fragen immer unten anhängen, damit die IDs gleich bleiben.
  const rueckblick = [
    [1, 'Welches Land wurde 2026 Fußball-Weltmeister?', 'Spanien'],
    [2, 'In welchen beiden italienischen Orten fanden 2026 die Olympischen Winterspiele hauptsächlich statt?', 'Mailand und Cortina d’Ampezzo'],
    [2, 'Welches Land gewann 2026 den Eurovision Song Contest in Wien?', 'Bulgarien'],
    [2, 'Wie viele Menschen flogen 2026 mit der Mission „Artemis II“ um den Mond?', 'Vier'],
    [3, 'Wie heißen die beiden Maskottchen der Winterspiele und Paralympics 2026?', 'Tina und Milo'],
  ];
  // Erfundene Muster, vor dem Spieleabend löschen.
  const werwars = [
    [1, 'Beispiel: Wer hat an Heiligabend die Soße mit Vanillepudding verwechselt?', 'Onkel Bernd'],
    [1, 'Beispiel: Wer ist beim Familienfoto rückwärts in den Gartenteich gefallen?', 'Tante Sabine'],
    [2, 'Beispiel: Wer hat als Kind dem Nachbarshund eine neue Frisur geschnitten?', 'Mama'],
    [2, 'Beispiel: Wer ist im Urlaub in den falschen Reisebus gestiegen und erst eine Stunde später aufgefallen?', 'Opa Werner'],
    [3, 'Beispiel: Wer hat jahrelang behauptet, den Kuchen selbst gebacken zu haben, obwohl er vom Bäcker war?', 'Oma Inge'],
    [3, 'Beispiel: Wer hat beim ersten Kennenlernen der Schwiegereltern den Namen der Gastgeberin dreimal falsch gesagt?', 'Papa'],
  ];

  const wissen = [
    [1, 'Wie heißt die Hauptstadt von Frankreich?', 'Paris'],
    [1, 'Wie viele Farben hat eine Verkehrsampel fürs Auto?', 'Drei: Rot, Gelb, Grün'],
    [1, 'Welches Tier ist das größte der Erde?', 'Der Blauwal'],
    [1, 'Was machen Bienen aus Nektar?', 'Honig'],
    [1, 'Auf welchem Kontinent liegt Ägypten hauptsächlich?', 'Afrika'],
    [2, 'Wie heißt der größte Planet unseres Sonnensystems?', 'Jupiter'],
    [2, 'Wie viele Bundesländer hat Deutschland?', '16'],
    [2, 'Wer malte die Mona Lisa?', 'Leonardo da Vinci'],
    [2, 'Welches Gas nehmen Pflanzen für die Fotosynthese aus der Luft auf?', 'Kohlendioxid'],
    [2, 'Wie heißt die Hauptstadt von Australien?', 'Canberra'],
    [2, 'Wie viele Spieler einer Fußballmannschaft stehen zu Spielbeginn auf dem Platz?', 'Elf'],
    [3, 'Welches chemische Zeichen hat Gold?', 'Au'],
    [3, 'Wer schrieb „Die Verwandlung“?', 'Franz Kafka'],
    [3, 'Wie heißt der längste Knochen des Menschen?', 'Der Oberschenkelknochen'],
    [3, 'In welchem Jahr wurde das Grundgesetz verkündet?', '1949'],
  ];
  // Funktionieren in jeder Familie: die Lösung wird am Tisch ermittelt.
  const famschaetz = [
    [1, 'Wie alt sind alle am Tisch zusammen?', 'am Tisch zusammenrechnen'],
    [1, 'Wie viele Menschen im Raum tragen gerade Socken?', 'nachsehen'],
    [1, 'Wie viele Stühle gibt es in dieser Wohnung?', 'nachzählen'],
    [1, 'Wie viele Kerzen oder Lichter brennen gerade in diesem Raum (Lichterkette zählt als eins)?', 'nachzählen'],
    [2, 'Wie viele Schuhe stehen gerade im Eingangsbereich?', 'nachzählen (einzelne Schuhe)'],
    [2, 'Wie groß sind die größte und die kleinste Person am Tisch zusammen, in Zentimetern?', 'nachmessen oder erfragen'],
    [2, 'Wie viele Gläser stehen gerade auf dem Tisch?', 'nachzählen'],
    [2, 'Wie viele Buchstaben haben alle Vornamen am Tisch zusammen?', 'gemeinsam zählen'],
    [3, 'Wie viele Kilometer sind alle Gäste heute zusammen angereist?', 'reihum fragen und addieren'],
    [3, 'Wie viele Fotos hat die Moderation heute auf dem Handy?', 'im Handy nachsehen'],
  ];
  // Erfundene Muster, vor dem Spieleabend ersetzen.
  const unserjahr = [
    [1, 'Beispiel: Wohin ging unser Sommerurlaub 2026?', 'An die Ostsee'],
    [1, 'Beispiel: Wer wurde 2026 eingeschult?', 'Mia'],
    [2, 'Beispiel: Welches Haushaltsgerät hat 2026 den Geist aufgegeben?', 'Die Waschmaschine'],
    [2, 'Beispiel: Wer hat 2026 ein neues Hobby angefangen, und welches?', 'Papa, Brot backen'],
    [3, 'Beispiel: In welchem Monat haben wir 2026 das große Gartenfest gefeiert?', 'Im Juni'],
  ];

  // Weitere Allgemeinfragen, je Zeile: Schwierigkeit|Frage|Lösung
  const zeilen = (text) => text.trim().split('\n').map((z) => z.split('|'));
  const mehrWissen = zeilen(`
1|Wie heißt die Hauptstadt von Italien?|Rom
1|Wie heißt die Hauptstadt von Spanien?|Madrid
1|Wie heißt die Hauptstadt von Österreich?|Wien
1|Wie viele Tage hat ein Schaltjahr?|366
1|Welche Farbe entsteht, wenn man Blau und Gelb mischt?|Grün
1|Wie viele Beine hat eine Spinne?|Acht
1|Wie viele Beine hat ein Insekt?|Sechs
1|Welches Tier ist für seinen besonders langen Hals bekannt und lebt in Afrika?|Die Giraffe
1|Wie nennt man ein junges Pferd?|Fohlen
1|Wie nennt man ein junges Schaf?|Lamm
1|Aus welcher Frucht werden Rosinen gemacht?|Aus Weintrauben
1|Welcher Planet ist der Sonne am nächsten?|Merkur
1|Wie viele Kontinente gibt es nach der üblichen deutschen Zählung mit Antarktika, wenn Amerika als zwei zählt?|Sieben
1|Wie heißt der Hund von Micky Maus?|Pluto
1|Welche Märchenfigur verliert einen gläsernen Schuh?|Aschenputtel (Cinderella)
1|In welchem Märchen lassen zwei Kinder Brotkrumen im Wald fallen?|Hänsel und Gretel
1|Wie viele Zwerge leben mit Schneewittchen?|Sieben
1|Welches Instrument hat schwarze und weiße Tasten und steht oft im Wohnzimmer?|Das Klavier
1|Wie heißt der gefrorene Zustand von Wasser?|Eis
1|In welche Richtung geht die Sonne auf?|Im Osten
1|Welches Tier trägt sein Junges in einem Beutel und hüpft?|Das Känguru
1|Wie viele Seiten hat ein Würfel?|Sechs
1|Welche Jahreszeit folgt auf den Sommer?|Der Herbst
1|Wie heißt das Lieblingsessen von Garfield?|Lasagne
1|Welches Organ pumpt das Blut durch den Körper?|Das Herz
1|Wie viele Buchstaben hat das deutsche Alphabet ohne Umlaute und ß?|26
1|Aus welchem Land kommt die Pizza?|Aus Italien
1|Welches Gemüse soll laut Volksmund gut für die Augen sein?|Die Karotte
1|Wie heißt die Königin in einem Bienenvolk?|Die Bienenkönigin (Weisel)
1|Womit atmen Fische?|Mit Kiemen
1|Welcher Vogel kann nicht fliegen, aber sehr gut schwimmen und trägt scheinbar einen Frack?|Der Pinguin
1|Wie heißt das größte Landtier der Erde?|Der Afrikanische Elefant
1|Welche Stadt ist die Hauptstadt von Deutschland?|Berlin
1|Wie viele Minuten dauert ein Fußballspiel regulär?|90
1|Welche Farben hat die deutsche Flagge?|Schwarz, Rot, Gold
2|Wie heißt die Hauptstadt von Portugal?|Lissabon
2|Wie heißt die Hauptstadt von Norwegen?|Oslo
2|Wie heißt die Hauptstadt von Kanada?|Ottawa
2|Wie heißt die Hauptstadt von Japan?|Tokio
2|Wie heißt die Hauptstadt der Schweizer Eidgenossenschaft (Bundesstadt)?|Bern
2|Wie heißt die Hauptstadt von Polen?|Warschau
2|Wie heißt die Hauptstadt von Griechenland?|Athen
2|Wie heißt die Hauptstadt von Bayern?|München
2|Wie heißt die Hauptstadt von Niedersachsen?|Hannover
2|Wie heißt die Hauptstadt von Sachsen?|Dresden
2|Welcher Fluss fließt durch Hamburg?|Die Elbe
2|Welcher Fluss fließt durch London?|Die Themse
2|Welcher Fluss fließt durch Paris?|Die Seine
2|Wie heißt der höchste Berg Deutschlands?|Die Zugspitze
2|Welches ist der größte Ozean der Erde?|Der Pazifik
2|In welchem Land stehen die Pyramiden von Gizeh?|In Ägypten
2|In welcher Stadt steht das Kolosseum?|In Rom
2|In welchem Land liegt Machu Picchu?|In Peru
2|Welches Land hat die Form eines Stiefels?|Italien
2|Wer komponierte die „Ode an die Freude“ in seiner 9. Sinfonie?|Ludwig van Beethoven
2|Wer schrieb „Romeo und Julia“?|William Shakespeare
2|Wer schrieb den „Faust“?|Johann Wolfgang von Goethe
2|Wer schrieb „Pippi Langstrumpf“?|Astrid Lindgren
2|Wer malte „Die Sternennacht“?|Vincent van Gogh
2|Wer erfand den Buchdruck mit beweglichen Lettern in Europa?|Johannes Gutenberg
2|Wer entdeckte 1928 das Penicillin?|Alexander Fleming
2|Wer war der erste Bundeskanzler der Bundesrepublik Deutschland?|Konrad Adenauer
2|Wer war die erste Bundeskanzlerin Deutschlands?|Angela Merkel
2|Welche Blutkörperchen transportieren den Sauerstoff?|Die roten Blutkörperchen
2|Welches Organ filtert das Blut und bildet den Urin?|Die Niere
2|Welches Vitamin bildet die Haut mit Hilfe von Sonnenlicht?|Vitamin D
2|Bei wie viel Grad Celsius siedet Wasser auf Meereshöhe?|Bei 100 Grad
2|Welches Gas macht den größten Teil unserer Luft aus?|Stickstoff
2|Welcher Planet wird auch der Rote Planet genannt?|Der Mars
2|Welcher Planet ist für seine auffälligen Ringe berühmt?|Der Saturn
2|Wie heißt unsere Galaxie?|Die Milchstraße
2|Welches Metall ist bei Zimmertemperatur flüssig?|Quecksilber
2|Wie nennt man Tiere, die nur Pflanzen fressen?|Pflanzenfresser (Herbivoren)
2|Welches ist das schnellste Landtier?|Der Gepard
2|Welches Säugetier kann aktiv fliegen?|Die Fledermaus
2|Wie viele Herzen hat ein Oktopus?|Drei
2|Aus welchem Rohstoff wird Schokolade hauptsächlich hergestellt?|Aus Kakaobohnen
2|Aus welchem Land stammt der Gouda-Käse?|Aus den Niederlanden
2|Welche Hauptzutat hat Guacamole?|Avocado
2|Wie viele Ringe hat das olympische Symbol?|Fünf
2|In welcher Sportart gibt es einen „Home Run“?|Im Baseball
2|Wie viele Punkte zählt die Mitte (Bull’s Eye) beim Darts?|50
2|Wie viele Saiten hat eine Violine?|Vier
2|Welche Währung gilt in Großbritannien?|Das Pfund Sterling
2|Welche Währung gilt in der Schweiz?|Der Schweizer Franken
2|Aus welcher Band kamen John Lennon und Paul McCartney?|Die Beatles
2|Wie heißt die Schule für Hexerei und Zauberei bei Harry Potter?|Hogwarts
2|Wie heißt der Schneemann in „Die Eiskönigin“?|Olaf
2|Wie heißt der kleine Clownfisch, der in einem Pixar-Film gesucht wird?|Nemo
2|Welche römische Zahl steht für 50?|L
2|Wie nennt man ein Dreieck mit drei gleich langen Seiten?|Gleichseitiges Dreieck
2|Wie viel ist ein Dutzend?|Zwölf
3|Wie heißt die Hauptstadt von Neuseeland?|Wellington
3|Wie heißt die Hauptstadt von Brasilien?|Brasília
3|Wie heißt die Hauptstadt der Türkei?|Ankara
3|Wie heißt die Hauptstadt von Island?|Reykjavík
3|Wie heißt die Hauptstadt von Schleswig-Holstein?|Kiel
3|Wie heißt die Hauptstadt von Sachsen-Anhalt?|Magdeburg
3|Welches ist flächenmäßig das größte Land der Erde?|Russland
3|Welches ist flächenmäßig das kleinste Land der Erde?|Die Vatikanstadt
3|Welches ist der tiefste See der Erde?|Der Baikalsee
3|Welcher Kanal verbindet das Mittelmeer mit dem Roten Meer?|Der Suezkanal
3|Welche Meerenge trennt Europa und Afrika am westlichen Mittelmeer?|Die Straße von Gibraltar
3|In welchem Jahr begann der Erste Weltkrieg?|1914
3|In welchem Jahr erreichte Kolumbus Amerika?|1492
3|In welchem Jahr veröffentlichte Martin Luther seine 95 Thesen?|1517
3|In welchem Jahr begann die Französische Revolution?|1789
3|Wer entwickelte die Relativitätstheorie?|Albert Einstein
3|Wer entdeckte die Röntgenstrahlen?|Wilhelm Conrad Röntgen
3|Welche Forscherin erhielt Nobelpreise in Physik und in Chemie?|Marie Curie
3|Wer flog als erster Mensch ins Weltall?|Juri Gagarin
3|Wer komponierte die Oper „Die Zauberflöte“?|Wolfgang Amadeus Mozart
3|Wer komponierte „Die vier Jahreszeiten“?|Antonio Vivaldi
3|Wer schrieb „Die Buddenbrooks“?|Thomas Mann
3|Wer malte die Decke der Sixtinischen Kapelle?|Michelangelo
3|Welches chemische Zeichen hat Eisen?|Fe
3|Welches chemische Zeichen hat Silber?|Ag
3|Wie heißt das härteste natürliche Mineral?|Der Diamant
3|Wie nennt man die Umwandlung von fest direkt zu gasförmig?|Sublimation
3|Welches ist das größte Organ des Menschen?|Die Haut
3|Wie viele Chromosomen hat eine normale menschliche Körperzelle?|46
3|Welches Säugetier legt Eier und hat einen Schnabel wie eine Ente?|Das Schnabeltier
3|Wie nennt man eine Gruppe von Wölfen?|Rudel
3|Welche Zahl ist die kleinste Primzahl?|Zwei
3|Wie heißt die längste Seite eines rechtwinkligen Dreiecks?|Hypotenuse
3|Aus welchem Getreide wird Sake hergestellt?|Aus Reis
1|Wie heißt die Hauptstadt von Großbritannien?|London
1|Welches Tier macht „Muh“ und gibt Milch?|Die Kuh
1|Wie heißt der Bär aus dem „Dschungelbuch“?|Balu
1|Welche Form hat ein Stoppschild?|Achteckig
2|Wie heißt die Hauptstadt der Niederlande?|Amsterdam
2|Wie heißt die Hauptstadt von Schweden?|Stockholm
2|Wie heißt die Hauptstadt von Dänemark?|Kopenhagen
2|Wie heißt die Hauptstadt von Hessen?|Wiesbaden
2|Welches Gebirge trennt Spanien und Frankreich?|Die Pyrenäen
2|Wer schrieb die Kindergeschichten vom Räuber Hotzenplotz?|Otfried Preußler
3|Wie heißt die Hauptstadt von Argentinien?|Buenos Aires
3|Wie heißt die Hauptstadt von Mecklenburg-Vorpommern?|Schwerin
3|Welches chemische Zeichen hat Kupfer?|Cu
3|Wie nennt man die Angst vor Spinnen?|Arachnophobie
`);
  const mehrSchaetzen = zeilen(`
1|Wie viele Stunden hat eine Woche?|168 Stunden
1|Wie viele Karten hat ein Skatblatt?|32
1|Wie viele Karten hat ein Pokerblatt ohne Joker?|52
1|Wie viele Augen haben alle Seiten eines Würfels zusammen?|21
1|Wie viele Felder mit Zahlen hat ein klassisches Sudoku insgesamt?|81
1|Wie viele Zähne hat ein vollständiges Milchgebiss?|20
1|Wie viele Zentimeter ist ein DIN-A4-Blatt lang?|29,7 Zentimeter
1|Wie viele Gramm wiegt ein Stück Butter im deutschen Supermarkt üblicherweise?|250 Gramm
1|Wie viele Spielfiguren stehen zu Beginn auf einem Schachbrett?|32
1|Wie viele Steine hat jede Person zu Beginn beim Mühlespiel?|9
1|Wie viele Tage haben die Monate April, Mai und Juni zusammen?|91
1|Wie viele Monate im Jahr haben 31 Tage?|7
1|Wie viele Meter ist eine olympische Schwimmbahn lang?|50 Meter
1|Wie viele Löcher hat eine volle Golfrunde?|18
1|Wie viele Sekunden hat eine Stunde?|3.600
2|Wie hoch ist der Mount Everest, in Metern?|8.849 Meter
2|Wie hoch ist der Kilimandscharo, in Metern?|etwa 5.895 Meter
2|Wie hoch ist der Mont Blanc, in Metern?|etwa 4.806 Meter
2|Wie hoch ist der Berliner Fernsehturm, in Metern?|etwa 368 Meter
2|Wie hoch ist der Burj Khalifa in Dubai, in Metern?|etwa 828 Meter
2|Wie hoch ist das Brandenburger Tor mit Quadriga, in Metern?|etwa 26 Meter
2|Wie hoch ist die Freiheitsstatue samt Sockel, in Metern?|etwa 93 Meter
2|Wie viele Länder grenzen an Deutschland?|9
2|Wie viele Sterne hat die Flagge der USA?|50
2|Wie viele Tasten eines normalen Klaviers sind schwarz?|36
2|Wie viele Sinfonien hat Beethoven vollendet?|9
2|Wie viele Bände hat die Harry-Potter-Hauptreihe?|7
2|Wie viele Elemente stehen im Periodensystem?|118
2|Wie viele Wirbel hat die Halswirbelsäule eines Menschen?|7
2|Wie viele Halswirbel hat eine Giraffe?|7
2|In welchem Jahr sank die Titanic?|1912
2|In welchem Jahr wurde der Euro als Bargeld eingeführt?|2002
2|In welchem Jahr fanden die Olympischen Spiele in München statt?|1972
2|In welchem Jahr wurde Deutschland wiedervereinigt?|1990
2|In welchem Jahr kam das erste iPhone auf den Markt?|2007
2|In welchem Jahr wurde Deutschland zum ersten Mal Fußball-Weltmeister der Männer?|1954
2|Wie viele Minuten braucht das Licht ungefähr von der Sonne zur Erde?|etwa 8 Minuten
2|Wie viele Tage braucht der Mond für eine Runde um die Erde?|etwa 27 Tage
2|Wie viele Liter Blut hat ein erwachsener Mensch ungefähr?|etwa 5 bis 6 Liter
2|Wie viel Prozent der Erdoberfläche sind mit Wasser bedeckt?|etwa 71 Prozent
3|Wie lang ist die Donau, in Kilometern?|etwa 2.850 Kilometer
3|Wie lang ist der Äquator, in Kilometern?|etwa 40.075 Kilometer
3|Wie groß ist der Durchmesser der Erde am Äquator, in Kilometern?|etwa 12.756 Kilometer
3|Wie weit ist die Sonne im Mittel von der Erde entfernt, in Millionen Kilometern?|etwa 150 Millionen Kilometer
3|Wie schnell ist das Licht, in Kilometern pro Sekunde?|etwa 300.000 Kilometer pro Sekunde
3|Wie schnell ist der Schall in der Luft bei 20 Grad, in Metern pro Sekunde?|etwa 343 Meter pro Sekunde
3|Wie tief ist der Marianengraben an seiner tiefsten Stelle, in Metern?|etwa 11.000 Meter
3|Wie tief ist der Baikalsee an seiner tiefsten Stelle, in Metern?|etwa 1.640 Meter
3|Wie lang ist die Golden Gate Bridge insgesamt, in Metern?|etwa 2.700 Meter
3|Wie lang ist der Nord-Ostsee-Kanal, in Kilometern?|etwa 98 Kilometer
3|Wie groß ist die Fläche Deutschlands, in Quadratkilometern?|etwa 357.600 Quadratkilometer
3|Wie viele Tage dauert ein Jahr auf dem Merkur, gemessen in Erdentagen?|etwa 88 Tage
3|Wie viele Muskeln hat der Mensch ungefähr?|etwa 650
3|In welchem Jahr wurde der Kölner Dom vollendet?|1880
3|In welchem Jahr wurde das Brandenburger Tor fertiggestellt?|1791
3|In welchem Jahr fanden die ersten Olympischen Spiele der Neuzeit statt?|1896
3|In welchem Jahr gelang den Brüdern Wright der erste Motorflug?|1903
3|In welchem Jahr wurde die Berliner Mauer gebaut?|1961
3|Wie viele Tage hat ein Zeitraum von vier Jahren mit genau einem Schaltjahr?|1.461
3|Wie viele Stufen hat der Eiffelturm vom Boden bis zur Spitze ungefähr?|etwa 1.665
`);

  const fragen = [];
  const add = (f) => fragen.push(Object.assign({ id: 'start-' + (fragen.length + 1), tipp: '' }, f));
  schaetz.forEach(([s, frage, loesung]) => add({ kategorie: 'schaetzen', schwierigkeit: s, frage, loesung }));
  weihnachten.forEach(([s, frage, loesung]) => add({ kategorie: 'weihnachten', schwierigkeit: s, frage, loesung }));
  aktion.forEach(([s, art, begriff]) => add({ kategorie: 'aktion', schwierigkeit: s, art, frage: art, loesung: begriff }));
  platzhalter.forEach((frage) => add({ kategorie: 'unserjahr', schwierigkeit: 2, frage, loesung: '', platzhalter: true }));

  rueckblick.forEach(([s, frage, loesung]) => add({ kategorie: 'weihnachten', schwierigkeit: s, frage, loesung }));
  werwars.forEach(([s, frage, loesung]) => add({ kategorie: 'werwars', schwierigkeit: s, frage, loesung }));

  wissen.forEach(([s, frage, loesung]) => add({ kategorie: 'wissen', schwierigkeit: s, frage, loesung }));
  famschaetz.forEach(([s, frage, loesung]) => add({ kategorie: 'famschaetz', schwierigkeit: s, frage, loesung }));
  unserjahr.forEach(([s, frage, loesung]) => add({ kategorie: 'unserjahr', schwierigkeit: s, frage, loesung }));

  [['wissen', mehrWissen], ['schaetzen', mehrSchaetzen]].forEach(([kategorie, liste]) =>
    liste.forEach(([s, frage, loesung]) => add({ kategorie, schwierigkeit: Number(s), frage, loesung })));

  // Zweite Erweiterung
  zeilen(`
1|Wie heißt das Fell-Muster, für das Zebras bekannt sind?|Streifen
1|Welches Tier ist das Wappentier auf dem deutschen Bundeswappen?|Der Adler
1|Wie nennt man ein junges Huhn?|Küken
1|Welches Obst ist gebogen, gelb und wächst in Büscheln?|Die Banane
1|Wie viele Räder hat ein Dreirad?|Drei
1|Welche Farbe entsteht, wenn man Rot und Weiß mischt?|Rosa
1|Wie heißt die Comic-Maus, deren Freundin Minnie heißt?|Micky Maus
1|Womit misst man die Temperatur?|Mit einem Thermometer
1|Welches Tier baut Dämme in Flüssen?|Der Biber
1|Aus welchem Getränk der Kuh macht man Käse?|Aus Milch
1|Wie heißt der rosarote Freund von Winnie Puuh?|Ferkel
1|Welches Insekt entsteht aus einer Raupe?|Der Schmetterling
2|Wie heißt die Hauptstadt von Irland?|Dublin
2|Wie heißt die Hauptstadt von Ungarn?|Budapest
2|Wie heißt die Hauptstadt von Tschechien?|Prag
2|Wie heißt die Hauptstadt von Finnland?|Helsinki
2|Wie heißt die Hauptstadt von Belgien?|Brüssel
2|Welcher Fluss fließt durch Wien und Budapest?|Die Donau
2|Welche Insel ist die größte im Mittelmeer?|Sizilien
2|Welches ist die größte deutsche Insel?|Rügen
2|An welche zwei Meere grenzt Deutschland?|Nordsee und Ostsee
2|Welches ist das größte Bundesland nach Fläche?|Bayern
2|Wie heißt das große Korallenriff vor der Küste Australiens?|Great Barrier Reef
2|In welcher Stadt steht der Schiefe Turm?|In Pisa
2|Welche Stadt ist berühmt für ihre Kanäle und Gondeln?|Venedig
2|Wie heißt der Uhrturm in London, dessen große Glocke „Big Ben“ heißt?|Elizabeth Tower
2|Welches Organ des Menschen wird beim Atmen mit Luft gefüllt?|Die Lunge
2|Wie heißt der grüne Farbstoff der Pflanzen?|Chlorophyll
2|Welche Kraft lässt Gegenstände zu Boden fallen?|Die Schwerkraft (Gravitation)
2|Wie nennt man einen Forscher, der Sterne und Planeten untersucht?|Astronom
2|Welches Gerät erfand Alexander Graham Bell zum Sprechen über Entfernungen (Patent 1876)?|Das Telefon
2|Wie heißt der Zauberer mit langem Bart an König Artus’ Hof?|Merlin
2|Welcher Held raubt laut Sage den Reichen und gibt den Armen?|Robin Hood
2|Wer schrieb „Das doppelte Lottchen“?|Erich Kästner
2|Wie heißen die Brüder, die deutsche Märchen sammelten?|Grimm (Jacob und Wilhelm)
2|In welcher Sportart wird in Wimbledon gespielt?|Tennis
2|Welche Farbe hat das Trikot des Gesamtführenden bei der Tour de France?|Gelb
2|Wie viele Spieler eines Volleyballteams stehen in der Halle auf dem Feld?|Sechs
2|Welches Instrument spielt man mit zwei Stöcken auf Trommeln und Becken?|Das Schlagzeug
2|Wie nennt man ein Sechseck mit einem anderen Fachwort?|Hexagon
3|Wie heißt die Hauptstadt von Marokko?|Rabat
3|Wie heißt die Hauptstadt von Peru?|Lima
3|Wie heißt die Hauptstadt von Südkorea?|Seoul
3|Wie heißt die Hauptstadt von Kenia?|Nairobi
3|Wie heißt die Hauptstadt von Thüringen?|Erfurt
3|Wie heißt die Hauptstadt von Rheinland-Pfalz?|Mainz
3|Wie heißt die Hauptstadt des Saarlandes?|Saarbrücken
3|Welches Gebirge gilt als Grenze zwischen Europa und Asien in Russland?|Der Ural
3|Wie heißt die größte Insel der Erde?|Grönland
3|Welches chemische Zeichen hat Natrium?|Na
3|Welches chemische Zeichen hat Blei?|Pb
3|Wie nennt man die Wissenschaft von den Pilzen?|Mykologie
3|Welcher Naturforscher schrieb „Über die Entstehung der Arten“?|Charles Darwin
3|Wer formulierte die drei Gesetze der Bewegung und das Gravitationsgesetz?|Isaac Newton
3|Wer malte „Das Mädchen mit dem Perlenohrring“?|Jan Vermeer
3|Wer schrieb „Die Leiden des jungen Werthers“?|Johann Wolfgang von Goethe
3|Wer schrieb „Die Räuber“?|Friedrich Schiller
3|Welcher Komponist schrieb den „Ring des Nibelungen“?|Richard Wagner
3|Wie nennt man ein Wort, das vorwärts und rückwärts gleich gelesen wird?|Palindrom
3|Welcher römische Gott entspricht dem griechischen Zeus?|Jupiter
`).forEach(([s, frage, loesung]) => add({ kategorie: 'wissen', schwierigkeit: Number(s), frage, loesung }));
  zeilen(`
1|Wie viele Beine haben drei Spinnen und zwei Käfer zusammen?|36
1|Wie viele Stunden hat ein Wochenende aus Samstag und Sonntag?|48 Stunden
1|Wie viele Eier sind in drei Zehnerkartons und zwei Sechserkartons zusammen?|42
1|Wie viele Finger haben alle Personen einer vierköpfigen Familie zusammen, Daumen mitgezählt?|40
1|Wie viele Tage sind es vom 1. Dezember bis einschließlich Silvester?|31
1|Wie viele Wochen hat ein Jahr, abgerundet?|52
1|Wie viele Zentimeter hat ein Kilometer?|100.000
1|Wie viele Karten einer Farbe gibt es in einem Skatblatt?|8
1|Wie viele Punkte gibt es insgesamt in einem Skatspiel zu verteilen?|120
1|Wie viele Milliliter passen in eine handelsübliche große Flasche mit anderthalb Litern?|1.500
2|Wie viele Steine hat ein klassisches Dominospiel bis zur Doppelsechs?|28
2|Wie viele Felder hat das Spielfeld bei „Scrabble“?|225
2|Wie viele Kugeln liegen beim Poolbillard (8-Ball) zu Beginn auf dem Tisch, die weiße mitgezählt?|16
2|Wie viele Tasten hat eine Oktave auf dem Klavier von C bis H, weiße und schwarze zusammen?|12
2|Wie viele Zeitzonen-Stunden liegen zwischen Berlin und Tokio im Winter?|8 Stunden
2|Wie viele Zeichen hat eine deutsche IBAN?|22
2|Wie viele Kantone hat die Schweiz?|26
2|Wie viele Bundesländer hat Österreich?|9
2|Wie viele Planeten unseres Sonnensystems sind größer als die Erde?|4
2|Wie viele Spieler stehen beim Handball pro Team auf dem Feld, Torwart mitgezählt?|7
2|Wie hoch hängt ein Basketballkorb, in Metern?|3,05 Meter
2|Wie breit ist ein Fußballtor, in Metern?|7,32 Meter
2|Wie lang ist ein Tennisplatz, in Metern?|23,77 Meter
2|In welchem Jahr wurde die Bundesrepublik Deutschland gegründet?|1949
2|In welchem Jahr endete der Zweite Weltkrieg?|1945
2|In welchem Jahr erschien der erste Harry-Potter-Band auf Englisch?|1997
2|In welchem Jahr fand die Fußball-WM in Deutschland statt, die „Sommermärchen“ genannt wird?|2006
3|Wie hoch ist das Ulmer Münster, in Metern?|etwa 161,5 Meter
3|Wie hoch ist der Brocken im Harz, in Metern?|1.141 Meter
3|Wie hoch ist der Großglockner, in Metern?|etwa 3.798 Meter
3|Wie hoch ist der Fuji in Japan, in Metern?|etwa 3.776 Meter
3|Wie lang ist die Elbe insgesamt, in Kilometern?|etwa 1.094 Kilometer
3|In welchem Jahr wurde Schloss Neuschwanstein erstmals für Besucher geöffnet?|1886
3|In welchem Jahr wurde der Eiffelturm eröffnet?|1889
3|In welchem Jahr wurde das World Wide Web öffentlich freigegeben?|1991
3|In welchem Jahr fuhr die erste deutsche Eisenbahn von Nürnberg nach Fürth?|1835
3|In welchem Jahr brach der Vesuv aus und verschüttete Pompeji?|79 nach Christus
3|Wie viele Knochen hat ein menschlicher Fuß üblicherweise?|26
3|Wie viele Monde des Jupiter entdeckte Galileo Galilei?|4
3|Wie viele Karat hat reines Gold?|24
`).forEach(([s, frage, loesung]) => add({ kategorie: 'schaetzen', schwierigkeit: Number(s), frage, loesung }));
  zeilen(`
1|Welche Farbe hat der Mantel des Weihnachtsmanns üblicherweise?|Rot
1|Wie viele Türchen hat ein klassischer Adventskalender?|24
1|Wer zieht den Schlitten des Weihnachtsmanns?|Rentiere
1|Welches Gebäck in Halbmondform ist in der Adventszeit beliebt?|Vanillekipferl
1|Welches Gemüse dient dem Schneemann klassisch als Nase?|Die Karotte
1|Durch welchen Teil des Hauses kommt der Weihnachtsmann der Sage nach?|Durch den Schornstein
1|Wie nennt man den letzten Abend des Jahres?|Silvester
1|Welches Kleeblatt gilt als Glücksbringer zum neuen Jahr?|Das vierblättrige
1|Wie heißt der Futtertrog, in dem das Jesuskind lag?|Krippe
1|Wer besuchte laut Weihnachtsgeschichte als Erste das Kind, nachdem ein Engel es ihnen verkündet hatte?|Die Hirten
2|Was leitete die drei Weisen nach Bethlehem?|Ein Stern
2|Wie heißt der finstere Begleiter des Nikolaus in Deutschland?|Knecht Ruprecht
2|Wie heißt der gehörnte Begleiter des Nikolaus im Alpenraum?|Krampus
2|Am wievielten Dezember ist Barbaratag, an dem man Kirschzweige schneidet?|Am 4. Dezember
2|Welcher Tag ist der 26. Dezember im kirchlichen Kalender, benannt nach einem Heiligen?|Stephanstag
2|Aus welcher Stadt stammen die berühmten Printen?|Aus Aachen
2|Welche Stadt ist für ihr Marzipan berühmt und liegt an der Trave?|Lübeck
2|Welches Gewürz in Stangenform kommt in den Glühwein?|Zimt
2|Wie heißt die grüne Figur, die in einem Kinderbuch von Dr. Seuss Weihnachten stehlen will?|Der Grinch
2|In welchem Film mit drei Nüssen geht es um ein Mädchen und einen Prinzen?|Drei Haselnüsse für Aschenbrödel
2|Wie heißt der kurze Silvester-Sketch mit Miss Sophie und Butler James?|Dinner for One
2|Wie viele Gäste sitzen bei „Dinner for One“ nur in der Einbildung am Tisch?|Vier
2|Welches Tier gilt zum neuen Jahr als Glücksbringer und wird oft aus Marzipan verschenkt?|Das Schwein
2|Welches Lied beginnt mit „Leise rieselt der …“?|Schnee
2|Wie geht der Liedanfang weiter: „Ihr Kinderlein, …“?|kommet
2|Aus welchem Land stammt der Brauch des Panettone?|Aus Italien
2|Wie nennt man die vier Wochen vor Weihnachten?|Adventszeit
2|Welche Pflanze mit roten Hochblättern heißt auch Poinsettie?|Der Weihnachtsstern
3|Aus welchem Land stammt das Lied „Jingle Bells“?|Aus den USA
3|Wer schrieb „A Christmas Carol“?|Charles Dickens
3|Von wem stammt das Märchen „Das Mädchen mit den Schwefelhölzern“?|Hans Christian Andersen
3|Wer schrieb das Märchen „Nussknacker und Mausekönig“?|E. T. A. Hoffmann
3|Wie heißt das Fest der Erscheinung des Herrn mit einem anderen Wort?|Epiphanias
3|In welchem Land bringt die Hexe Befana den Kindern Geschenke?|In Italien
3|In welchem Land stellt man sich den Joulupukki als Weihnachtsmann vor?|In Finnland
3|Von wem stammt der Text von „Stille Nacht“?|Joseph Mohr
3|Wer komponierte die Melodie von „Stille Nacht“?|Franz Xaver Gruber
3|Wer sang den Welthit „All I Want for Christmas Is You“?|Mariah Carey
3|Welches Duo veröffentlichte „Last Christmas“?|Wham!
3|Nach welchem Papst ist der Name „Silvester“ für den 31. Dezember benannt?|Silvester I.
`).forEach(([s, frage, loesung]) => add({ kategorie: 'weihnachten', schwierigkeit: Number(s), frage, loesung }));
  zeilen(`
1|Wie viele Brillen sind gerade im Raum?|nachzählen
1|Wie viele Handys liegen oder stecken gerade im Raum?|nachzählen
1|Wie viele Kissen gibt es im Wohnzimmer?|nachzählen
1|Wie viele Löffel liegen in der Besteckschublade?|nachzählen
1|Wie viele Kugeln hängen am Weihnachtsbaum (oder an der Weihnachtsdeko)?|nachzählen
2|Wie viele Fenster hat diese Wohnung?|nachzählen
2|Wie viele Türen, ohne Schranktüren, hat diese Wohnung?|nachzählen
2|Wie viele Bücher stehen im größten Regal?|nachzählen
2|Wie viele Magnete hängen am Kühlschrank?|nachzählen
2|Wie viele Schritte sind es von der Haustür bis zum Kühlschrank?|abschreiten
2|Wie viele Knöpfe tragen alle am Tisch zusammen?|nachzählen
3|Wie viele Münzen hat die älteste Person am Tisch im Portemonnaie?|nachsehen
3|Wie viele Zentimeter ist der Esstisch lang?|nachmessen
3|Wie viele Schlüssel haben alle Gäste zusammen dabei?|nachzählen
3|Wie viele Jahre liegen zwischen der ältesten und der jüngsten Person am Tisch?|ausrechnen
`).forEach(([s, frage, loesung]) => add({ kategorie: 'famschaetz', schwierigkeit: Number(s), frage, loesung }));
  zeilen(`
1|Pantomime|Zähne putzen
1|Pantomime|Skifahren
1|Pantomime|Schneeballschlacht
1|Pantomime|Angeln
1|Pantomime|Elefant
1|Pantomime|Suppe löffeln
2|Pantomime|Christbaum schmücken
2|Pantomime|Raclette essen
2|Pantomime|Feuerwerksrakete zünden
2|Pantomime|Eisbaden
2|Pantomime|Fenster putzen
2|Pantomime|Kaugummi am Schuh
3|Pantomime|Nach dem Lichtschalter im Dunkeln suchen
3|Pantomime|Geschenk, das einem nicht gefällt
3|Pantomime|Weihnachtsgans tranchieren
1|Zeichnen|Schneeflocke
1|Zeichnen|Lebkuchenhaus
1|Zeichnen|Pinguin
1|Zeichnen|Kerze
1|Zeichnen|Fahrrad
1|Zeichnen|Sonnenblume
2|Zeichnen|Schlittenfahrt
2|Zeichnen|Leuchtturm
2|Zeichnen|Fondue
2|Zeichnen|Glücksschwein
2|Zeichnen|Weihnachtsmarkt
2|Zeichnen|Dinosaurier
3|Zeichnen|Familienfoto
3|Zeichnen|Verspätung
3|Zeichnen|Neujahrskater
1|Summen|Alle meine Entchen
1|Summen|Hänschen klein
1|Summen|Backe, backe Kuchen
1|Summen|Happy Birthday
1|Summen|Schneeflöckchen, Weißröckchen
2|Summen|Lasst uns froh und munter sein
2|Summen|Leise rieselt der Schnee
2|Summen|Morgen kommt der Weihnachtsmann
2|Summen|Ihr Kinderlein, kommet
2|Summen|Der Mond ist aufgegangen
2|Summen|We Wish You a Merry Christmas
3|Summen|Ode an die Freude
3|Summen|Es ist ein Ros entsprungen
3|Summen|Feliz Navidad
3|Summen|In der Weihnachtsbäckerei
`).forEach(([s, art, begriff]) => add({ kategorie: 'aktion', schwierigkeit: Number(s), art, frage: art, loesung: begriff }));

  // Dritte Erweiterung
zeilen(`
1|Wie nennt man ein junges Rind?|Kalb
1|Wie nennt man eine junge Katze?|Kätzchen
1|Welches Tier trägt sein Haus auf dem Rücken und kriecht sehr langsam?|Die Schnecke
1|Welches Tier schläft mit dem Kopf nach unten in Höhlen?|Die Fledermaus
1|Welcher Vogel ruft nachts „Schuhu“?|Die Eule
1|Aus welchem Getreide wird klassisches Weißbrot gebacken?|Aus Weizen
1|Aus welcher Pflanze gewinnt man in Deutschland den meisten Haushaltszucker?|Aus der Zuckerrübe
1|Welche Frucht wird zu Apfelmus verarbeitet?|Der Apfel
1|Welches Gemüse bringt einen beim Schneiden oft zum Weinen?|Die Zwiebel
1|Aus welcher Knolle macht man Pommes frites?|Aus der Kartoffel
1|Welche Farben hat eine Biene?|Gelb (bräunlich) und Schwarz
1|Wie viele Finger hat eine Hand?|Fünf
1|Mit welchem Sinnesorgan riechen wir?|Mit der Nase
1|Welches Werkzeug benutzt man, um einen Nagel einzuschlagen?|Den Hammer
1|Womit näht man einen Knopf an?|Mit Nadel und Faden
1|Welches Fahrzeug fährt auf Schienen und hat eine Lokomotive?|Der Zug
1|Welches Verkehrsmittel startet und landet auf einem Flughafen?|Das Flugzeug
1|Wie nennt man das Haus eines Eskimos aus Schneeblöcken?|Iglu
1|Welche Jahreszeit kommt nach dem Winter?|Der Frühling
1|Welcher Wochentag kommt nach Mittwoch?|Donnerstag
1|Welcher Monat hat am wenigsten Tage?|Der Februar
1|Wie heißt der elfte Monat des Jahres?|November
1|Welche Form hat ein Ei?|Oval
1|Welche Märchenfigur trägt eine rote Kappe und besucht die Großmutter?|Rotkäppchen
1|Welches Märchen handelt von einer Prinzessin, die hundert Jahre schläft?|Dornröschen
1|In welchem Märchen lässt eine junge Frau ihr langes Haar aus einem Turm herab?|Rapunzel
1|Welche Holzpuppe bekommt beim Lügen eine lange Nase?|Pinocchio
1|Wie heißt die freche Biene aus der bekannten Zeichentrickserie?|Maja
1|Welche Comicfiguren sind klein, blau und tragen weiße Mützen?|Die Schlümpfe
1|Welche Familie in einer US-Zeichentrickserie hat gelbe Haut?|Die Simpsons
1|Wie heißt der grüne Oger aus dem gleichnamigen Film?|Shrek
1|Wie heißt der Löwenjunge in „Der König der Löwen“?|Simba
1|Wie heißt der Cowboy in „Toy Story“?|Woody
2|Wie heißt die Hauptstadt von Kroatien?|Zagreb
2|Wie heißt die Hauptstadt von Rumänien?|Bukarest
2|Wie heißt die Hauptstadt von Bulgarien?|Sofia
2|Wie heißt die Hauptstadt von Serbien?|Belgrad
2|Wie heißt die Hauptstadt der Slowakei?|Bratislava
2|Wie heißt die Hauptstadt von Slowenien?|Ljubljana
2|Wie heißt die Hauptstadt der Ukraine?|Kyjiw (Kiew)
2|Wie heißt die Hauptstadt von China?|Peking
2|Wie heißt die Hauptstadt von Indien?|Neu-Delhi
2|Wie heißt die Hauptstadt von Thailand?|Bangkok
2|Wie heißt die Hauptstadt von Mexiko?|Mexiko-Stadt
2|Wie heißt die Hauptstadt von Kuba?|Havanna
2|Wie heißt die Hauptstadt von Brandenburg?|Potsdam
2|Wie heißt die Hauptstadt von Nordrhein-Westfalen?|Düsseldorf
2|Wie heißt die Hauptstadt von Baden-Württemberg?|Stuttgart
2|Welcher Fluss fließt durch Köln?|Der Rhein
2|Welcher Fluss fließt durch Rom?|Der Tiber
2|Welcher Fluss fließt durch Dresden?|Die Elbe
2|Welcher Fluss fließt durch Frankfurt am Main?|Der Main
2|An welchem Fluss liegt die Loreley?|Am Rhein
2|Welcher See liegt zwischen Deutschland, Österreich und der Schweiz?|Der Bodensee
2|Wie heißt der größte See, der vollständig in Deutschland liegt?|Die Müritz
2|Welches Mittelgebirge liegt im Südwesten Deutschlands und ist für Kuckucksuhren bekannt?|Der Schwarzwald
2|Auf welcher Insel liegt der Ort Westerland?|Auf Sylt
2|In welchem Land liegt die Stadt Marrakesch?|In Marokko
2|In welchem Land steht das Taj Mahal?|In Indien
2|In welcher Stadt steht die Akropolis?|In Athen
2|In welcher Stadt steht die Kirche Sagrada Família?|In Barcelona
2|In welcher Stadt steht die Karlsbrücke?|In Prag
2|In welchem Land liegt die antike Felsenstadt Petra?|In Jordanien
2|In welchem US-Bundesstaat liegt der Grand Canyon?|In Arizona
2|Welches Land nennt man das Land der aufgehenden Sonne?|Japan
2|Welches Land hat ein Ahornblatt in der Flagge?|Kanada
2|Welche Flagge zeigt ein weißes Kreuz auf rotem, quadratischem Grund?|Die Schweizer Flagge
2|Welches skandinavische Land ist für Fjorde besonders berühmt?|Norwegen
2|Wie heißt die große Wüste im Norden Afrikas?|Die Sahara
2|Wie heißt der längste Fluss Südamerikas?|Der Amazonas
2|Auf welchem Kontinent leben Kängurus in freier Wildbahn?|In Australien
2|An welchem Pol leben Eisbären?|Am Nordpol (Arktis)
2|Welches Tier gilt als „König der Tiere“?|Der Löwe
2|Welches Tier kann seine Farbe wechseln und hat eine sehr lange Zunge?|Das Chamäleon
2|Wie nennt man ein weibliches Pferd?|Stute
2|Wie nennt man den lauten Ruf des Hirsches in der Brunft?|Das Röhren
2|Aus welchem Material besteht das Geweih eines Hirsches?|Aus Knochen
2|Welcher ist der größte lebende Vogel?|Der Strauß
2|Welcher kleine Vogel kann in der Luft stehen und rückwärts fliegen?|Der Kolibri
2|Wie heißt das Kind eines Frosches, bevor es Beine hat?|Kaulquappe
2|Zu welcher Tiergruppe gehört der Wal?|Zu den Säugetieren
2|Welcher Baum trägt Eicheln?|Die Eiche
2|Welcher Nadelbaum verliert im Winter seine Nadeln?|Die Lärche
2|Welche Blume dreht ihren Kopf in jungen Jahren mit der Sonne?|Die Sonnenblume
2|Aus welchen Früchten wird Wein hergestellt?|Aus Weintrauben
2|Aus welcher Frucht wird Olivenöl gepresst?|Aus der Olive
2|Welches Gewürz gewinnt man aus den Blütenfäden einer Krokusart?|Safran
2|Welche Hülsenfrucht ist die Basis von Hummus?|Die Kichererbse
2|Aus welchem Land stammt das Gericht Sushi in seiner bekannten Form?|Aus Japan
2|Aus welchem Land kommt die Paella?|Aus Spanien
2|Aus welchem Land kommt der Feta-Käse?|Aus Griechenland
2|Welches Gebäck aus Frankreich hat die Form einer Mondsichel?|Das Croissant
2|Wie nennt man die italienische Nachspeise mit Löffelbiskuits, Mascarpone und Kaffee?|Tiramisu
2|Welche Zutat lässt Hefeteig aufgehen?|Die Hefe (durch Kohlendioxid)
2|Wie viele Sinne unterscheidet man klassisch beim Menschen?|Fünf
2|Welcher Teil des Auges gibt ihm seine Farbe?|Die Iris
2|Wo im Körper sitzen Hammer, Amboss und Steigbügel?|Im Ohr
2|Welches Organ baut Alkohol hauptsächlich ab?|Die Leber
2|Welches Mineral ist besonders wichtig für feste Knochen und Zähne?|Kalzium
2|Welches Metall braucht der Körper für den roten Blutfarbstoff?|Eisen
2|Wie nennt man den Übergang von flüssig zu gasförmig?|Verdampfen (Verdunsten)
2|Wie nennt man gefrorenen Tau?|Raureif (Reif)
2|Welches Naturereignis entsteht, wenn Sonnenlicht in Regentropfen gebrochen wird?|Der Regenbogen
2|Womit misst man den Luftdruck?|Mit dem Barometer
2|In welcher Einheit misst man elektrische Spannung?|In Volt
2|In welcher Einheit misst man elektrische Leistung?|In Watt
2|Wie nennt man Energie aus der Wärme im Erdinneren?|Geothermie (Erdwärme)
2|Welcher Himmelskörper verursacht hauptsächlich Ebbe und Flut?|Der Mond
2|Wie nennt man es, wenn der Mond die Sonne verdeckt?|Sonnenfinsternis
2|Welcher Planet ist von der Sonne aus gesehen der dritte?|Die Erde
2|Welcher Planet wird Morgen- oder Abendstern genannt?|Die Venus
2|Wie viele Ecken hat ein Fünfeck und wie heißt es mit Fachwort?|Fünf, Pentagon
2|Wie nennt man den Abstand von der Kreismitte zum Rand?|Radius
2|Welche römische Zahl steht für 100?|C
2|Welche römische Zahl steht für 1000?|M
2|Wie viel ist ein Schock, ein altes Zählmaß?|60
2|Wer schrieb „Emil und die Detektive“?|Erich Kästner
2|Wer schrieb „Die unendliche Geschichte“?|Michael Ende
2|Wer schrieb „Die kleine Hexe“?|Otfried Preußler
2|Wer schrieb „Tom Sawyer“?|Mark Twain
2|Wer schrieb „Die Schatzinsel“?|Robert Louis Stevenson
2|Wer erfand den Detektiv Sherlock Holmes?|Arthur Conan Doyle
2|Wie heißt der Assistent und Freund von Sherlock Holmes?|Dr. Watson
2|Wer schrieb „Der kleine Prinz“?|Antoine de Saint-Exupéry
2|Wie heißt der Kapitän in Jules Vernes „20.000 Meilen unter dem Meer“?|Kapitän Nemo
2|Wie heißt der weiße Wal im Roman von Herman Melville?|Moby Dick
2|Welche Autorin schuf „Die fünf Freunde“?|Enid Blyton
2|Wer zeichnete die Bildergeschichte „Max und Moritz“?|Wilhelm Busch
2|Wer malte „Der Schrei“?|Edvard Munch
2|Welcher spanische Maler ist ein Mitbegründer des Kubismus?|Pablo Picasso
2|Welches Instrument hat üblicherweise sechs Saiten und ein Schallloch?|Die Gitarre
2|Welches Blasinstrument hat einen Zug, mit dem man die Tonhöhe verändert?|Die Posaune
2|Aus welchem Land stammte die Band ABBA?|Aus Schweden
2|Wer wurde als „King of Pop“ bezeichnet?|Michael Jackson
2|Wer wurde als „King of Rock ’n’ Roll“ bezeichnet?|Elvis Presley
2|Welche Sängerin ist als „Queen of Pop“ bekannt?|Madonna
2|Wie heißt der Frontmann der Band Queen, der 1991 starb?|Freddie Mercury
2|Wie heißt das Raumschiff in „Star Trek“, das Captain Kirk befehligt?|Enterprise
2|Wie heißt der kleine grüne Jedi-Meister aus „Star Wars“?|Yoda
2|Welcher Schauspieler spielte Forrest Gump?|Tom Hanks
2|Wie heißt der Agent mit der Nummer 007?|James Bond
2|In welcher Sportart kämpft man um den Davis Cup?|Im Tennis
2|In welcher Sportart gibt es „Abschläge“, „Greens“ und „Birdies“?|Im Golf
2|Wie heißt die höchste deutsche Fußballliga der Männer?|Bundesliga
2|Welche Farbe hat die Karte für einen Platzverweis im Fußball?|Rot
2|Wie nennt man einen Lauf über 42,195 Kilometer?|Marathon
2|In welcher Sportart wird ein Puck gespielt?|Im Eishockey
2|Welche Sportart verbindet Skilanglauf und Schießen?|Biathlon
3|Wie heißt die Hauptstadt von Lettland?|Riga
3|Wie heißt die Hauptstadt von Litauen?|Vilnius
3|Wie heißt die Hauptstadt von Albanien?|Tirana
3|Wie heißt die Hauptstadt von Chile?|Santiago de Chile
3|Wie heißt die Hauptstadt von Kolumbien?|Bogotá
3|Wie heißt die Hauptstadt von Vietnam?|Hanoi
3|Wie heißt die Hauptstadt der Mongolei?|Ulaanbaatar
3|Wie heißt die Hauptstadt von Äthiopien?|Addis Abeba
3|Wie heißt die Hauptstadt von Saudi-Arabien?|Riad
3|Wie heißt die Hauptstadt von Luxemburg?|Luxemburg
3|Wie heißt die Hauptstadt von Liechtenstein?|Vaduz
3|Wie heißt der höchste Berg Österreichs?|Der Großglockner
3|Welcher ist der höchste Berg Afrikas?|Der Kilimandscharo
3|Welcher Fluss fließt durch Kairo?|Der Nil
3|Welcher Fluss fließt durch Lissabon ins Meer?|Der Tejo
3|Zu welchem Land gehört die Insel Kreta?|Zu Griechenland
3|Welche Meerenge trennt Asien und Nordamerika?|Die Beringstraße
3|Welcher Kanal verbindet Atlantik und Pazifik in Mittelamerika?|Der Panamakanal
3|In welchem Land liegt der Tafelberg bei Kapstadt?|In Südafrika
3|Welches chemische Zeichen hat Sauerstoff?|O
3|Welches chemische Zeichen hat Zinn?|Sn
3|Welches chemische Zeichen hat Kalium?|K
3|Welches chemische Zeichen hat Quecksilber?|Hg
3|Welches Element hat die Ordnungszahl 1?|Wasserstoff
3|Welches Edelgas füllt oft Luftballons, die schweben sollen?|Helium
3|Wie lautet die chemische Formel von Kochsalz?|NaCl
3|In welcher Einheit misst man die Frequenz?|In Hertz
3|In welcher Einheit misst man die Kraft?|In Newton
3|Wie nennt man die Wissenschaft von den Vögeln?|Ornithologie
3|Wie nennt man die Wissenschaft von den Insekten?|Entomologie
3|Wie heißen die kleinsten Blutgefäße?|Kapillaren
3|Wie heißt die Körperschlagader mit Fachwort?|Aorta
3|Welche Drüse produziert Insulin?|Die Bauchspeicheldrüse
3|Wie heißt der kleinste Knochen im menschlichen Körper?|Der Steigbügel
3|Wer entwickelte die erste Impfung gegen Pocken?|Edward Jenner
3|Wer erfand das Dynamit?|Alfred Nobel
3|Wer baute 1941 mit der Z3 einen der ersten funktionsfähigen Computer?|Konrad Zuse
3|Wer entzifferte die ägyptischen Hieroglyphen mit Hilfe des Steins von Rosette?|Jean-François Champollion
3|Wer umsegelte mit seiner Expedition erstmals die Erde, starb aber unterwegs?|Ferdinand Magellan
3|Wer erreichte 1911 als Erster den Südpol?|Roald Amundsen
3|Wer bestieg 1953 zusammen mit Tenzing Norgay als Erster den Mount Everest?|Edmund Hillary
3|Welcher französische Kaiser verlor die Schlacht bei Waterloo?|Napoleon
3|Welcher Kanzler wurde als „Eiserner Kanzler“ bezeichnet?|Otto von Bismarck
3|Welcher Bundeskanzler kniete 1970 in Warschau nieder?|Willy Brandt
3|Welche englische Königin regierte von 1837 bis 1901?|Victoria
3|Wie hieß der erste Präsident der USA?|George Washington
3|Wer schrieb „Die Blechtrommel“?|Günter Grass
3|Wer schrieb „Der Prozess“?|Franz Kafka
3|Wer schrieb „Krieg und Frieden“?|Leo Tolstoi
3|Wer schrieb „Don Quijote“?|Miguel de Cervantes
3|Wer schrieb „Nathan der Weise“?|Gotthold Ephraim Lessing
3|Wer komponierte die Oper „Carmen“?|Georges Bizet
3|Wer komponierte „Schwanensee“?|Peter Tschaikowsky
3|Wer komponierte den „Bolero“?|Maurice Ravel
3|Wer komponierte die „Wassermusik“?|Georg Friedrich Händel
3|Wer malte „Das letzte Abendmahl“ an eine Klosterwand in Mailand?|Leonardo da Vinci
3|Welcher niederländische Maler schuf „Die Nachtwache“?|Rembrandt
3|Welche griechische Göttin ist die Göttin der Weisheit?|Athene
3|Welcher griechische Gott ist der Herrscher der Meere?|Poseidon
3|Wie heißt der einäugige Riese der griechischen Sage?|Zyklop
3|Welcher Held der griechischen Sage hatte eine verwundbare Ferse?|Achilles
3|Wie heißt der germanische Donnergott?|Thor (Donar)
3|Wie nennt man ein Wort, das aus den umgestellten Buchstaben eines anderen besteht?|Anagramm
1|Welches Tier liefert uns Wolle für Pullover am häufigsten?|Das Schaf
1|Wie nennt man das Zuhause eines Vogels, in das er Eier legt?|Nest
2|Wie heißt die Hauptstadt von Malta?|Valletta
2|Wie heißt die Hauptstadt von Zypern?|Nikosia
2|Wie heißt die Hauptstadt von Bremen, dem Bundesland?|Bremen
2|Welches ist das einzige Land, das auf dem Festland an Portugal grenzt?|Spanien
2|Wie nennt man eine Landfläche, die ganz von Wasser umgeben ist?|Insel
2|Welches Gerät zeigt mit einer Magnetnadel nach Norden?|Der Kompass
2|Wie heißt die Zahl unter dem Bruchstrich?|Nenner
2|Wie heißt die Zahl über dem Bruchstrich?|Zähler
3|Wie heißt die Hauptstadt von Nepal?|Kathmandu
3|Wie heißt die Hauptstadt von Ecuador?|Quito
`).forEach(([s, frage, loesung]) => add({ kategorie: 'wissen', schwierigkeit: Number(s), frage, loesung }));
zeilen(`
1|Wie viele Beine haben fünf Stühle mit je vier Beinen und drei Hocker mit je drei Beinen zusammen?|29
1|Wie viele Räder haben vier Autos und fünf Fahrräder zusammen, ohne Ersatzräder?|26
1|Wie viele Stunden haben drei volle Tage?|72 Stunden
1|Wie viele Minuten hat eine Schulstunde in Deutschland üblicherweise?|45 Minuten
1|Wie viele Sekunden hat eine Viertelstunde?|900
1|Wie viele Monate sind sechs Jahre?|72
1|Wie viele Eier sind fünf Dutzend?|60
1|Wie viele Zentimeter sind zweieinhalb Meter?|250
1|Wie viele Gramm sind ein Pfund?|500
1|Wie viele Liter sind ein Hektoliter?|100
1|Am ersten Advent brennt eine Kerze, am zweiten zwei und so weiter. Wie viele sind das an allen vier Sonntagen zusammengezählt?|10
1|Wie viele Flügel haben drei Schmetterlinge zusammen?|12
1|Wie viele Beine haben zwei Kamele, drei Strauße und eine Spinne zusammen?|22
1|Wie viele Ecken haben drei Dreiecke und zwei Quadrate zusammen?|17
1|Wie viele Kanten hat ein Würfel?|12
1|Wie viele Ecken hat ein Würfel?|8
1|Wie viele Zacken hat ein Schneekristall typischerweise?|6
1|Wie viele Farben zählt man klassisch im Regenbogen?|7
2|Wie viele Karten hat ein Rommé-Spiel mit zwei Blättern und sechs Jokern?|110
2|Wie viele Steine hat jede Person zu Beginn beim Backgammon?|15
2|Wie viele Kegel stehen beim Kegeln?|9
2|Wie viele Pins stehen beim Bowling?|10
2|Wie viele Zahlen kann man bei „6 aus 49“ auf einem Tippfeld ankreuzen?|6
2|Wie viele Felder hat ein Mensch-ärgere-dich-nicht-Spielbrett auf der Laufbahn?|40
2|Wie viele Straßen (Grundstücke mit Farbe, ohne Bahnhöfe und Werke) gibt es beim klassischen Monopoly?|22
2|Wie viele Buchstaben hat das griechische Alphabet?|24
2|Aus wie vielen Punkten besteht das Grundraster der Brailleschrift?|6
2|Wie viele Saiten hat eine klassische Konzertharfe ungefähr?|etwa 47
2|Wie viele Musiker spielen in einem Streichquartett?|4
2|Wie viele Linien hat ein Notensystem?|5
2|Wie viele Spieler eines Basketballteams stehen auf dem Feld?|5
2|Wie viele Spieler hat eine Mannschaft beim Feldhockey auf dem Platz?|11
2|Wie viele Minuten dauert ein Eishockeyspiel regulär?|60 Minuten
2|Wie viele Minuten dauert ein Handballspiel der Erwachsenen regulär?|60 Minuten
2|Wie weit ist der Elfmeterpunkt von der Torlinie entfernt, in Metern?|etwa 11 Meter
2|Wie hoch ist ein Fußballtor, in Metern?|2,44 Meter
2|Wie hoch hängt das Netz beim Volleyball der Männer, in Metern?|2,43 Meter
2|Wie lang ist eine Runde auf einer Leichtathletik-Laufbahn, in Metern?|400 Meter
2|Wie viele Disziplinen hat der Zehnkampf?|10
2|Wie viele Disziplinen hat der Triathlon?|3
2|Alle wie viele Jahre finden Olympische Sommerspiele statt?|4
2|In welchem Jahr war das Reaktorunglück von Tschernobyl?|1986
2|In welchem Jahr starb Johann Sebastian Bach?|1750
2|In welchem Jahr wurde Wolfgang Amadeus Mozart geboren?|1756
2|In welchem Jahr wurde Ludwig van Beethoven geboren?|1770
2|In welchem Jahr wurde Johann Wolfgang von Goethe geboren?|1749
2|In welchem Jahr wurde Albert Einstein geboren?|1879
2|In welchem Jahr kam der VW-Käfer zum letzten Mal in Mexiko vom Band?|2003
2|In welchem Jahr wurde Google gegründet?|1998
2|In welchem Jahr ging Wikipedia online?|2001
2|In welchem Jahr erschien der erste „Star Wars“-Film in den USA?|1977
2|In welchem Jahr wurde der erste Teil von „Toy Story“ veröffentlicht?|1995
2|In welchem Jahr fand die erste Fußball-Weltmeisterschaft statt?|1930
2|In welchem Jahr wurde Elizabeth II. Königin?|1952
2|Wie viele Stockwerke hat das Empire State Building?|102
2|Wie viele Zähne hat ein erwachsener Hund üblicherweise?|42
2|Wie viele Tage ist eine Hauskatze ungefähr trächtig?|etwa 63 bis 67 Tage
2|Wie viele Monate ist eine Elefantenkuh ungefähr trächtig?|etwa 22 Monate
2|Wie schnell kann ein Gepard ungefähr laufen, in km/h?|etwa 100 bis 110 km/h
2|Wie groß kann eine Giraffe werden, in Metern?|bis etwa 5,5 bis 6 Meter
2|Wie lang kann ein Blauwal ungefähr werden, in Metern?|etwa 30 Meter
2|Wie oft schlägt das Herz eines Erwachsenen in Ruhe pro Minute ungefähr?|etwa 60 bis 80 Mal
2|Wie hoch ist die normale Körpertemperatur des Menschen, in Grad?|etwa 37 Grad
2|Bei wie viel Grad Fahrenheit gefriert Wasser?|32 Grad Fahrenheit
3|Wie viele Stufen hat die Spanische Treppe in Rom?|etwa 135
3|Wie hoch ist der Schiefe Turm von Pisa ungefähr, in Metern?|etwa 56 Meter
3|Wie hoch ist der Big-Ben-Turm in London, in Metern?|etwa 96 Meter
3|Wie hoch ist die Cheops-Pyramide heute ungefähr, in Metern?|etwa 138 Meter
3|Wie hoch ist der Stuttgarter Fernsehturm, in Metern?|etwa 217 Meter
3|Wie hoch ist der Watzmann, in Metern?|etwa 2.713 Meter
3|Wie hoch ist der Ätna ungefähr, in Metern?|etwa 3.350 Meter
3|Wie lang ist der Nil, in Kilometern?|etwa 6.650 Kilometer
3|Wie lang ist der Main, in Kilometern?|etwa 527 Kilometer
3|Wie lang ist die Weser, in Kilometern?|etwa 450 Kilometer
3|Wie lang ist der Gotthard-Basistunnel, in Kilometern?|etwa 57 Kilometer
3|Wie groß ist die Fläche des Bodensees, in Quadratkilometern?|etwa 536 Quadratkilometer
3|Wie alt ist das Universum ungefähr, in Milliarden Jahren?|etwa 13,8 Milliarden Jahre
3|Wie alt ist die Erde ungefähr, in Milliarden Jahren?|etwa 4,5 Milliarden Jahre
3|Wie viele Jahre braucht der Jupiter für eine Runde um die Sonne?|etwa 12 Jahre
3|Wie viele Jahre braucht der Halleysche Komet für einen Umlauf?|etwa 76 Jahre
3|Wie heiß ist die Oberfläche der Sonne ungefähr, in Grad Celsius?|etwa 5.500 Grad
3|In welchem Jahr wurde Rom der Sage nach gegründet?|753 vor Christus
3|In welchem Jahr wurde Karl der Große zum Kaiser gekrönt?|800
3|In welchem Jahr endete der Dreißigjährige Krieg?|1648
3|In welchem Jahr wurde das Deutsche Kaiserreich gegründet?|1871
3|Wie viele Tasten hat eine Standard-Computertastatur in Deutschland ungefähr?|etwa 105
3|Wie viele Länder sind Mitglied der Vereinten Nationen?|193
3|Wie viele Knochen hat ein neugeborenes Baby ungefähr?|etwa 300
1|Wie viele Beine haben vier Hühner und drei Hasen zusammen?|20
1|Wie viele Tage haben zwei normale Jahre zusammen?|730
1|Wie viele Finger haben sechs Paar Handschuhe zusammen?|60
1|Wie viele Minuten sind zweieinhalb Stunden?|150
1|Wie viele Seiten haben vier Würfel zusammen?|24
1|Wie viele Stück sind ein halbes Dutzend plus ein Dutzend?|18
2|Wie viele Bundesstaaten hat Australien?|6
2|Wie viele Meter sind eine Seemeile?|1.852 Meter
2|In welchem Jahr wurde die Volljährigkeit in Westdeutschland auf 18 gesenkt?|1975
2|In welchem Jahr wurden in Deutschland die fünfstelligen Postleitzahlen eingeführt?|1993
3|In welchem Jahr durften Frauen in Deutschland erstmals reichsweit wählen?|1919
3|In welchem Jahr wurde das Penicillin entdeckt?|1928
`).forEach(([s, frage, loesung]) => add({ kategorie: 'schaetzen', schwierigkeit: Number(s), frage, loesung }));
zeilen(`
1|Welche Farbe haben die Nadeln eines Tannenbaums?|Grün
1|Womit schmückt man die Spitze des Weihnachtsbaums häufig?|Mit einem Stern oder Engel
1|Was hängen Kinder in englischsprachigen Ländern für Geschenke am Kamin auf?|Strümpfe
1|Wo wohnt der Weihnachtsmann der Sage nach?|Am Nordpol
1|Wie heißt das Fest, das am 25. Dezember gefeiert wird?|Weihnachten
1|Welches Gebäck wird oft als Haus mit Süßigkeiten gebaut?|Das Lebkuchenhaus
1|Welche Nuss knackt man traditionell häufig mit dem Nussknacker?|Die Walnuss
1|Welches Getränk wird auf Weihnachtsmärkten heiß und gewürzt aus Rotwein ausgeschenkt?|Glühwein
1|Womit stößt man um Mitternacht an Silvester traditionell an?|Mit Sekt
1|Was wünscht man sich zum Jahreswechsel mit den Worten „Guten …“?|Rutsch
1|Welcher Handwerker in Schwarz gilt als Glücksbringer?|Der Schornsteinfeger
1|Welches Eisen, das man Pferden anpasst, gilt als Glücksbringer?|Das Hufeisen
2|An welchem Datum ist Heiligabend?|Am 24. Dezember
2|Am wievielten Dezember ist Nikolaustag?|Am 6. Dezember
2|Aus welcher Stadt stammte der historische Bischof Nikolaus?|Aus Myra
2|Wie heißt die Mutter Jesu in der Weihnachtsgeschichte?|Maria
2|Wie heißt der Mann an Marias Seite?|Josef
2|Aus welcher Stadt reisten Maria und Josef nach Bethlehem?|Aus Nazareth
2|Welcher Kaiser ließ laut Lukas-Evangelium die Volkszählung durchführen?|Kaiser Augustus
2|Wie hieß der Engel, der Maria die Geburt ankündigte?|Gabriel
2|Welcher König fürchtete das neugeborene Kind?|Herodes
2|Welche zwei Tiere stehen traditionell an der Krippe?|Ochse und Esel
2|Wie heißt die Kirchenfeier am späten Heiligabend?|Christmette
2|An welchem Tag endet traditionell die Weihnachtszeit mit Mariä Lichtmess?|Am 2. Februar
2|Wie nennt man den Sonntag, an dem die zweite Adventskerze brennt?|Zweiter Advent
2|Welches Lied beginnt mit „Alle Jahre wieder kommt das …“?|Christuskind
2|Wie geht es weiter: „O du fröhliche, o du …“?|selige
2|Welche Jahreszeit besingt „Schneeflöckchen, Weißröckchen“?|Den Winter
2|Welcher Kohl wird in Norddeutschland im Winter gern zu Kassler und Pinkel gegessen?|Grünkohl
2|Welches Geflügel ist der klassische Weihnachtsbraten in Deutschland?|Die Gans
2|Welche Süßspeise aus Mandeln und Zucker formt man gern zu Kartoffeln?|Marzipan
2|Welches Frankfurter Weihnachtsgebäck besteht aus Marzipan und Mandeln?|Bethmännchen
2|Wie heißt das sternförmige Gebäck mit Zimt und Eiweißglasur?|Zimtstern
2|Aus welcher Region kommen die berühmten Holzfiguren wie Räuchermännchen und Schwibbögen?|Aus dem Erzgebirge
2|Wie heißt der beleuchtete Holzbogen, den man ins Fenster stellt?|Schwibbogen
2|Wie heißt das Holzgestell mit Flügelrad, das sich durch Kerzenwärme dreht?|Weihnachtspyramide
2|In welchem Filmklassiker zeigt ein Engel George Bailey am Heiligabend, was sein Leben wert ist?|Ist das Leben nicht schön?
2|In welcher US-Stadt irrt Kevin in „Kevin – Allein in …“ umher?|New York
2|Wie heißt der animierte Film, in dem ein Junge mit einem Zug zum Nordpol fährt?|Der Polarexpress
2|In welchem Land ist die Piñata zur Weihnachtszeit besonders verbreitet?|In Mexiko
2|In welchem Land kommt an Weihnachten oft ein Festessen mit frittiertem Hähnchen auf den Tisch?|In Japan
2|In welchem Land bringt das „Julebukking“ verkleidete Besucher an die Türen?|In Norwegen
2|Wie heißt das schwedische Lichterfest am 13. Dezember?|Luciafest
2|In welchem Land isst man an Silvester zwölf Trauben zu den Glockenschlägen?|In Spanien
2|Wer läutet in Österreich traditionell am Heiligabend zur Bescherung?|Das Christkind
3|In welchem Jahr wurde „Stille Nacht“ erstmals aufgeführt?|1818
3|In welchem Ort wurde „Stille Nacht“ erstmals gesungen?|In Oberndorf bei Salzburg
3|Welcher Theologe gilt als Erfinder des Adventskranzes?|Johann Hinrich Wichern
3|Wer schrieb den Text von „O Tannenbaum“ in der heute bekannten Fassung?|Ernst Anschütz
3|Welcher Reformator soll das Christkind als Gabenbringer gefördert haben?|Martin Luther
3|Wer schrieb den Text zu „Vom Himmel hoch, da komm ich her“?|Martin Luther
3|Welcher Komponist schrieb das Oratorium „Der Messias“?|Georg Friedrich Händel
3|Von welchem Sänger stammt der Klassiker „White Christmas“ als berühmteste Aufnahme?|Bing Crosby
3|Wer schrieb Musik und Text von „White Christmas“?|Irving Berlin
3|Von welchem Sänger stammt „Driving Home for Christmas“?|Chris Rea
3|Welche Sängerin machte „Rockin’ Around the Christmas Tree“ bekannt?|Brenda Lee
3|Aus welchem Land stammt der Brauch der Christmas Cracker?|Aus Großbritannien
`).forEach(([s, frage, loesung]) => add({ kategorie: 'weihnachten', schwierigkeit: Number(s), frage, loesung }));
zeilen(`
1|Wie viele Teller stehen gerade auf dem Tisch?|nachzählen
1|Wie viele Gabeln liegen gerade auf dem Tisch?|nachzählen
1|Wie viele Personen im Raum haben blaue Augen?|nachsehen
1|Wie viele Menschen am Tisch tragen etwas Rotes?|nachsehen
1|Wie viele Lampen gibt es in diesem Raum?|nachzählen
1|Wie viele Stofftiere gibt es in der Wohnung?|nachzählen
1|Wie viele Flaschen stehen gerade im Kühlschrank?|nachzählen
1|Wie viele Eier sind gerade im Kühlschrank?|nachzählen
1|Wie viele Uhren hängen oder stehen in der Wohnung?|nachzählen
1|Wie viele Mützen liegen gerade an der Garderobe?|nachzählen
2|Wie viele Tassen stehen im Küchenschrank?|nachzählen
2|Wie viele Fotos oder Bilder hängen an den Wänden dieses Raums?|nachzählen
2|Wie viele Treppenstufen führen zur Wohnungstür?|nachzählen
2|Wie viele Fernbedienungen gibt es in diesem Haushalt?|zusammensuchen und zählen
2|Wie viele Zimmerpflanzen gibt es in der Wohnung?|nachzählen
2|Wie viele Lichtschalter gibt es in diesem Raum und im Flur?|nachzählen
2|Wie viele Taschentücher sind noch in der angebrochenen Packung der Moderation?|nachzählen
2|Wie viele Reißverschlüsse tragen alle am Tisch zusammen?|nachzählen
2|Wie viele Monate liegen zwischen dem frühesten und dem spätesten Geburtstag im Kalenderjahr am Tisch?|reihum fragen
2|Wie viele Menschen am Tisch haben im ersten Halbjahr Geburtstag?|reihum fragen
3|Wie viele Zentimeter Umfang hat der Kopf der größten Person am Tisch?|nachmessen
3|Wie viele Sekunden kann die jüngste Person auf einem Bein stehen (höchstens 60)?|stoppen
3|Wie viele Schritte braucht die kleinste Person einmal quer durchs Wohnzimmer?|abschreiten
3|Wie viele Zentimeter hoch ist die Zimmertür?|nachmessen
3|Wie viele Apps hat die älteste Person am Tisch auf dem Handy?|nachsehen (ohne Handy zählt 0)
3|Wie viele Gramm wiegt eine volle Schüssel vom Tisch?|wiegen
3|Wie viele Haustiere hatten alle am Tisch insgesamt schon im Leben?|reihum fragen und addieren
3|Wie viele Umzüge haben alle am Tisch zusammen hinter sich?|reihum fragen und addieren
3|Wie viele Länder hat die weitgereisteste Person am Tisch besucht?|reihum fragen
3|Wie viele Jahre kennen sich die zwei Personen am Tisch, die sich am längsten kennen?|nachfragen
`).forEach(([s, frage, loesung]) => add({ kategorie: 'famschaetz', schwierigkeit: Number(s), frage, loesung }));
zeilen(`
1|Pantomime|Hund Gassi führen
1|Pantomime|Kochen
1|Pantomime|Schwimmen
1|Pantomime|Telefonieren
1|Pantomime|Fußball spielen
1|Pantomime|Frosch
1|Pantomime|Schlafen und schnarchen
1|Pantomime|Luftballon aufpusten
1|Pantomime|Regenschirm im Sturm
1|Pantomime|Affe
2|Pantomime|Bogenschießen
2|Pantomime|Kamel reiten
2|Pantomime|Kofferpacken
2|Pantomime|Zelt aufbauen
2|Pantomime|Spaghetti essen
2|Pantomime|Dirigent
2|Pantomime|Friseur
2|Pantomime|Rodeln
2|Pantomime|Sektkorken knallen lassen
2|Pantomime|Tapezieren
2|Pantomime|Staubsaugen
2|Pantomime|Schlange stehen an der Kasse
3|Pantomime|Mit vollem Tablett stolpern
3|Pantomime|Parkplatz suchen
3|Pantomime|IKEA-Regal aufbauen
3|Pantomime|Heimlich naschen
3|Pantomime|Selfie mit der ganzen Familie
3|Pantomime|Seiltänzer
3|Pantomime|Zahnarztbesuch
3|Pantomime|Passwort vergessen
1|Zeichnen|Haus
1|Zeichnen|Baum
1|Zeichnen|Sonne
1|Zeichnen|Katze
1|Zeichnen|Auto
1|Zeichnen|Fisch
1|Zeichnen|Blume
1|Zeichnen|Regenschirm
1|Zeichnen|Schmetterling
1|Zeichnen|Eistüte
2|Zeichnen|Vulkan
2|Zeichnen|Windmühle
2|Zeichnen|Ritterburg
2|Zeichnen|Heißluftballon
2|Zeichnen|Schildkröte
2|Zeichnen|Zahnbürste
2|Zeichnen|Wunderkerze
2|Zeichnen|Christstollen
2|Zeichnen|Zauberer
2|Zeichnen|Krake
2|Zeichnen|Rakete
2|Zeichnen|Sanduhr
3|Zeichnen|Jahreswechsel
3|Zeichnen|Muskelkater
3|Zeichnen|Geduld
3|Zeichnen|Heimweh
3|Zeichnen|Stromausfall
3|Zeichnen|Überraschung
3|Zeichnen|Familienfeier
3|Zeichnen|Diät
1|Summen|Stille Nacht
1|Summen|Fuchs, du hast die Gans gestohlen
1|Summen|Summ, summ, summ
1|Summen|Bruder Jakob
1|Summen|Laterne, Laterne
1|Summen|Alle Vögel sind schon da
1|Summen|Ein Männlein steht im Walde
1|Summen|Old MacDonald hat eine Farm
1|Summen|Kuckuck, Kuckuck, ruft’s aus dem Wald
1|Summen|Twinkle, Twinkle, Little Star
2|Summen|O du fröhliche
2|Summen|Süßer die Glocken nie klingen
2|Summen|Vom Himmel hoch, da komm ich her
2|Summen|Am Weihnachtsbaume die Lichter brennen
2|Summen|Joy to the World
2|Summen|Rudolph the Red-Nosed Reindeer
2|Summen|Das Wandern ist des Müllers Lust
2|Summen|Hoch auf dem gelben Wagen
2|Summen|Auld Lang Syne
2|Summen|Atemlos durch die Nacht
2|Summen|Yellow Submarine
3|Summen|Tochter Zion
3|Summen|Maria durch ein Dornwald ging
3|Summen|Thema aus „Star Wars“
3|Summen|Thema aus „James Bond“
3|Summen|An der schönen blauen Donau
3|Summen|Für Elise
3|Summen|Eine kleine Nachtmusik
3|Summen|We Are the Champions
3|Summen|Dancing Queen
`).forEach(([s, art, begriff]) => add({ kategorie: 'aktion', schwierigkeit: Number(s), art, frage: art, loesung: begriff }));

  root.STARTPAKET = fragen;
  if (typeof module !== 'undefined') module.exports = fragen;
})(typeof window !== 'undefined' ? window : globalThis);
