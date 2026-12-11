# Designregler for Save a Heart-siden

Oscar 10/12-2026: "Vi skal have sådan nogle designregler liggende omme bagved siden ... Når man hover på nogle knapper, så skal de hover i samme stil. Det hjælper ikke, at vi opfinder den dybe tallerken hver evig eneste gang."

Alt herunder ligger som kode i `stil.css` (afsnittet "Designregler") og `js/komponenter.js`. Byg aldrig en ny knap, et nyt felt eller en ny dropdown uden at bruge dem. Passer ingen, så udvid reglerne her først.

Forbillede: Airbnbs bookingflow på Mobbin (søgefelt med dropdown, kalender, bookingboks). Vi har taget idéen, ikke udseendet:
- [Søgefelt med dropdown](https://mobbin.com/screens/3fd8567f-befd-47db-a86b-75f0a6a8dd83)
- [Kalender i søgningen](https://mobbin.com/screens/7faf3cc8-5c44-4703-a51a-a00f9abe84f9)
- [Bookingboks og kalender på opslaget](https://mobbin.com/screens/d89fabd1-b72a-4e62-8868-66ddc1db68ad)
- [Liste med flueben ved det valgte](https://mobbin.com/screens/efd5aef0-731d-49b9-afe6-c568c117c4ba)

## Grundlag
| Ting | Værdi |
|---|---|
| Farver | lilla `--blomme` #5E1B50, mørk lilla `--blomme2` #4A1940, orange `--orange` #F58A1F (kun accent eller med lilla tekst), creme `--creme`, baggrund `--bg` |
| Skrift | Gabarito til overskrifter, Figtree til tekst (fra logopakken) |
| Hjørner | felter og chips 10-12 px, kort 14 px, popup og ark `--r-stor` 24 px, knapper helt runde |
| Skygger | kort `--skygge`, løftet kort `--skygge-loeft`, dropdown og kalender `--skygge-pop` |
| Bevægelse | `--tid` 0,15 s på alt. Dropdown glider 6 px ned og toner ind. Ark på telefon glider op nedefra |

## Én hover-regel for alt, der kan trykkes på
| Slags | Hover | Tryk | Valgt |
|---|---|---|---|
| Fyldt knap (`.kn`) | en tone mørkere | 98 % | |
| Lys knap (`.kn.lys`), punkt i en liste, menulink | creme baggrund | 98 % | lilla tekst + flueben |
| Felt, vælger, chip, kort med kant | kanten bliver lilla | 98 % | lilla fyld, hvid tekst |
| Kort med billede (`.pk`) | løftes 3 px med større skygge | | |
| Dag i kalenderen | lilla ring | 98 % | lilla fyld, hvid tal |

- Tastaturfokus er altid en orange ring på 3 px.
- Det, der ikke kan vælges, er svagt og gennemstreget (fx dage uden afrejse).

## Knapper
- Primær handling: `.kn` (lilla). Kun én pr. skærm.
- Sekundær: `.kn.lys` (hvid med lilla kant).
- Samme handling har samme ord overalt: "Find dit projekt", "Vis projekter", "Book din plads", "Vælg dato", "Betal depositum 1.500 kr.".

## Vælger (dropdown)
Skriv en almindelig `<select class="pynt" data-label="Land">` og læg `js/komponenter.js` til sidst på siden. Så bygges den om:
- Feltet viser en lille overskrift øverst og det valgte under, med en pil, der vender, når den åbner.
- Listen åbner i en hvid boks med runde hjørner lige under feltet. Hvert punkt kan have en lille undertekst (`<option data-sub="5 projekter">`), og det valgte har flueben.
- Lukker ved klik udenfor eller Esc. Piletasterne flytter mellem punkterne.
- På telefon kommer listen op som et ark nedefra med mørk baggrund bag.
- Sidens egen kode læser stadig bare `select.value` og lytter på `change`.

## Kalender
`<select class="pynt" data-vis="kalender" data-label="Ankomst">` med datoerne (ÅÅÅÅ-MM-DD) som valg.
- Viser 2 måneder på pc og 1 på telefon, med pile til næste og forrige måned.
- Kun de datoer, der er en afrejse, kan trykkes på. Resten er svage og gennemstregede.
- Teksten øverst skrives ud fra datoerne: "Ankomst er altid en onsdag" (eller den dag, projektet bruger), ellers "Vælg en af de mulige ankomstdage".

## Telefon
- Bookingboksen ligger som et ark: "Vælg dato" i bunden åbner det, og × eller Esc lukker det.
- Alt, der kan trykkes på, er mindst 40 x 40 px (dage 44 px).

## Forløbet: find projekt, vælg dato, book (Oscar 10/12: "som om man er videre i en booking process")
- Søg på forsiden åbner `projekter.html` (resultatsiden) med valgene i adressen (`?land=Kenya&omr=Dyr&tid=2027-02`), så man kan gå tilbage og dele en søgning.
- Øverst på resultatsiden og projektsiden står de 3 trin: 1 Find projekt, 2 Vælg dato og uger, 3 Book din plads. Det trin, man er på, er orange; færdige trin er lilla og kan trykkes på.
- Filtrene på resultatsiden er de samme vælgere som på forsiden, bare i en smal pille. Ændrer man et filter, opdateres listen med det samme (ingen ekstra knap).
- Resultatkortet (`SAHU.resultatkort` i js/side.js) er det samme på resultatsiden og i spørgsmålene: billede, land og by, fakta som små piller, to linjers tekst, pris fra, de næste 3 afrejser og "Se projekt".

## "Er du i tvivl?" (find-projekt.html)
- 4 spørgsmål, ét pr. skærm: hvad, hvor i verden, hvor længe, hvornår. Hvert svar viser, hvor mange projekter der passer.
- Et tryk på et svar går selv videre, så der er ingen "Næste"-knap (Oscar 10/12: "bare fjern næste og kun hav tilbage"). "Tilbage" står i bunden fra spørgsmål 2, og bjælken øverst viser, hvor langt man er.
- "Ved ikke endnu" findes på alle spørgsmål. Passer intet på alle svar, vises dem, der passer på flest, og det står ærligt i overskriften.
- Indgange: linket under søgningen på forsiden og boksen "Er du i tvivl?" på resultatsiden.

## Data bag søgningen
- Områderne og kortteksterne (by, varighed, bolig, krav, kort beskrivelse) er hentet fra den gamle sides egen søgning med `vaerktoej/omraader.py` (kun læsning) og lagt i data.js af `lav_data.py`. 3 projekter (Ghana og Zambia) har intet område på den gamle side.
- Ankomstdag: ikke alle projekter starter om onsdagen (nogle fredag, søndag eller mandag). Kalenderen skriver selv den rigtige dag ud fra datoerne.

## Tryghed og udtalelser (Oscar 10/12)
- Tryghedsbjælken under forsidebilledet: ét linjeikon i orange pr. løfte, det vigtige ord i fed. 4 punkter på pc, 2 x 2 på telefon.
- Lige under søgningen står "Det siger dem, der har været afsted": 3 rigtige citater fra de gamle rejseberetninger, ordret, med navn, land og et billede fra personens egen historie (`data-land`). Populære projekter kommer bagefter. På telefon kan man swipe mellem kortene.
- Citaterne er fra ca. 2013-2016 (vurderet ud fra billedernes filnavne). Nye citater fra nyere rejsende bør skiftes ind, før siden går live.

## Datoer på resultatkort (Oscar 10/12)
- Der står "Mulige afrejser" (og "i marts", hvis man har valgt en måned), aldrig "Næste afrejse", fordi datoerne er valg og ikke én fast afrejse. Er der flere datoer, står der "+ N andre datoer" med link.
- I spørgsmålet "Hvornår" står året én gang over sine måneder, ikke under hver måned.

## Forsidevideo og læsbar tekst i toppen (Oscar 10/12)
- Toppen kan vise en video. Billedet ligger under og ses, til videoen spiller, eller hvis den er slået fra. Videoen er altid uden lyd, kører i loop og har en stop-knap, der huskes. Den startes ikke ved "reducér bevægelse" eller dataspar.
- Teksten skal kunne læses oven på alt: mørkt slør i venstre side på pc og fra bunden på telefon, plus en blød skygge under teksten. Brug samme slør til alle forsidebilleder og videoer.
- Krav til selve videoen: `video/KRAV-TIL-VIDEOEN.md`.

## Pladsholdervideoer (Oscar 10/12: "for at sælge hjemmesiden så skal jeg jo have en placeholder")
- Forsidevideo og profilfilm er klippet af Jysk Rejsebureaus film (youtube.com/watch?v=6BStzTv2eWY) og må aldrig gå live. De har et gult mærke "Pladsholder" på siden og `data-kilde="pladsholder"`; `tjek_billeder.py` lister dem som OBS. Map Media (Anton) laver de rigtige.
- Forsidevideoen: 10 rolige klip uden tekst (4 med børn, 3 med skildpadder), sat ned i fart og med bløde overgange, ca. 23 sek. i loop, dæmpet lidt i lyset. Overgangen til den sandfarvede bjælke er skarp, uden streg. Lad videoen være præcis 100 % høj: går den 1 px ud over, ses en lys linje på Retina-skærme, fordi den stikker ud under det mørke lag (målt 10/12). Klippes igen med `scratchpad`-scriptet beskrevet i vaerktoej/LAES-MIG.md (vaerktoej/klip_video.py).
- Billedteksten ("Gadebørn i Tanzania") skjules, mens videoen kører, fordi videoen ikke er fra det projekt.
- Profilfilmen står efter udtalelserne: tekst til venstre, film til højre (på telefon filmen øverst). Én stor afspil-knap; filmen starter først ved tryk og med lyd.

## Udtalelser til at skimme (Oscar 10/12)
- Hvert kort har en kort fed linje med ikon øverst, der siger det vigtigste fra citatet (fx "Svar inden for 24 timer"), og citatet står under i almindelig kursiv. Linjen skal komme fra citatet selv, aldrig opfundet. Ingen stjerner, før der findes rigtige anmeldelser (ingen Trustpilot-side fundet 10/12).

## Spørgsmål og svar (faq.html, 10/12)
- Én side i stedet for 8 billedkort: søgefelt, emner som piller, "Det spørger de fleste om" (6 stk., mit gæt til Save a Heart siger andet), så alle spørgsmål under emner. Svaret foldes ud på siden.
- Teksten er Save a Hearts egen, ordret, hentet af `vaerktoej/lav_faq.py` fra den gamle side (70 spørgsmål, dubletter fjernet). Ret ikke i js/faq.js i hånden.
- Nederst: "Fandt du ikke svaret?" med ring og skriv.

## Klar til at komme afsted? (10/12)
- Lilla boks lige over bunden på forsiden og FAQ: "Find dit projekt" (orange) og under den "Stadig i tvivl? Svar på 4 spørgsmål ›".
- Ingen løfter, vi ikke kan stå inde for (fx "på 2 minutter").

## Hvornår i guiden (10/12)
- 12 måneder frem + "Senere", fordi datoerne går til 2028. Kalenderagtig: årstal til venstre, 6 måneder pr. række (3 på telefon), ingen ikoner.
- Guiden har "Forsiden" i toppen og "‹ Til forsiden" ved resultatet.

## Overgange (10/12)
- Få og rolige, ens overalt: indhold toner frem og glider ca. 10 px op på 0,3-0,4 sek.
- Skift mellem sider: blød toning, toppen står stille (view transitions; browsere uden det skifter bare).
- Guiden: hvert nyt spørgsmål og resultatet glider ind; den orange streg glider frem.
- Spørgsmål og svar: svaret toner frem. Ikke ::details-content med højde-animation, den skjulte svaret helt i Chrome.
- Alt slås fra, når telefonen eller computeren er sat til "reducer bevægelse".

## Filtrene på projektsiden (10/12)
- Man kan kun vælge det, der giver projekter: tallene regnes med de andre valg, valg med 0 skjules, og én linje nederst siger hvor mange og hvorfor ("10 lande er skjult, fordi de ikke har projekter inden for administration og jura"). Det samme i guiden.
- Ét valg ad gangen, ikke "vælg flere" (Oscar 10/12): kun 64 projekter, og "vælg flere" kræver en ekstra knap på telefonen. Verdensdelene Afrika, Asien og Sydamerika står øverst i Land, adskilt med en streg. Samme inddeling som guiden.
- Område bruger de 5 fra guiden (Børn og unge, Sundhed og omsorg, Dyr og natur, Sport, Kontor og organisation) med samme beskrivelse; under en gruppe med flere fag står fagene rykket ind (fx Jordemoder), så praktikanter kan finde deres fag. Listen står ét sted: `HVAD` i js/side.js. Feltet med lande hedder "Hvor" og starter på "Hele verden".

## Tidligste afrejse (10/12)
- Datoer tidligere end 14 dage fra i dag vises ingen steder (kort, filtre, guide, booking). Kilde: hendes FAQ "I princippet kan du fremsende din tilmelding 14 dage før afrejse". Ét tal: `TIDLIGST_DAGE` i js/side.js.
- Bookingboksen siger "Tidligste afrejse er 14 dage fra i dag."
- Oscar 10/12: behold 14 dage. Spørg stadig Save a Heart, fordi betingelserne kræver forsikringsdetaljer "senest 4 uger før ankomst", og godkendelsen kan tage op til 14 dage.

## Lister og kort, enkelt som et rejseselskab (Oscar 10/12)
- Listerne i Hvor, Område og Hvornår viser kun navne: ingen undertekster, intet antal projekter, ingen linje om skjulte valg. Valg uden projekter med de andre valg skjules stadig.
- Guiden viser heller ikke antal.
- Faktaknapperne på projektkortene har små orange ikoner: ur (længde), hus/familie/seng (bolig efter første ord), taske (arbejde).
- Telefon: de tre felter i lige store kolonner uden pile ("Hele verden", "Alle områder", "Alle datoer"), trinene 1-2-3 skjult i den klæbende bjælke. Listen åbner som et ark nedefra, over det mørke lag (`body.ark-aaben :has(.vlg.aaben){z-index:62}`).
- Område-listen: de 5 gruppenavne fede og orange (`--orange-tekst:#b85a00`, 4,7:1 mod hvid, så den kan læses; sidens lyse orange #f58a1f er kun 2,5:1 og bruges ikke til tekst). Fagene under er mindre (14 px), almindelig vægt og tættere.

## Farvepalette (10/12, se farver.html)
- Lilla er en accent: knapper, links, det valgte og bunden. Overskrifter og tekst i blæk (#2A1F28), ikke lilla.
- Højst én stor lilla flade pr. side: bunden (dyb lilla #3D1234). Tillidsbjælken er sand (#F3ECE4), "Klar til at komme afsted?" er fersken (#FEEDDD) med lilla knap.
- Orange (#F58A1F) til ikoner og små accenter; orange tekst bruger #B85A00. Valgt i guiden: lilla skær (#F7F4F6) med lilla kant.
- Alle farver står som variabler øverst i afsnittet "Farvepalette 10/12" i stil.css.

## Bløde overgange ved alt, der skifter (Oscar 10/12: "alt som skifter kan trykkes på ændres skal have en lidt smooth overgang")
- Som udgangspunkt får alt, der ændrer sig, når man trykker eller vælger, en kort overgang (0,15-0,3 s): sortering, filtre, uger og datoer, kalenderens måneder, emner i spørgsmål og svar, lister der åbner, fold-ud-felter og guidens trin.
- Brug `glat(fn)` fra js/side.js om den kode, der tegner det nye. Lister (`#liste`, `#faq-alle`) toner samlet: den gamle ud, den nye frem og 8 px op. Kortene flyver ikke enkeltvis til ny plads; på en lang liste blev skærmen tom et øjeblik (målt 10/12).
- Den faste søgebjælke har sit eget lag (`view-transition-name:filterbar`), så listen ikke lægger sig oven på den.
- Undtagelser: mens man skriver i et søgefelt (ville blinke ved hvert bogstav), og når man har bedt om mindre bevægelse (prefers-reduced-motion).
- Tjek med en video, ikke et enkelt skærmbillede: vaerktoej/tjek_overgange.js (kører overgangene på pc og telefon) og vaerktoej/film_af_sortering.js (optager skiftet som video, kør med skitsen serveret på localhost:5200); browservinduet i appen tegner ikke animationer, når det er skjult.

## Booking som løbebånd (Oscar 10/12: "får kun det, jeg skal nu de næste 2 minutter ... ikke hvad jeg skal de næste 45 minutter")
- Alle 37 felter fra hendes nuværende formular (msiteform 2197) spørges før depositum (variant A), men delt i et klar-trin og 8 små trin: Din rejse, Om dig, Helbred og straffeattest, Sprog, Kontakt, Nødkontakt, Lidt om dig, Forsikring og betaling. Til sidst en tak-skærm med hvad der sker nu.
- Man ser kun det trin, man er i, og navnet på det næste ("Trin 3 af 8 · Helbred · Næste: Sprog"), plus 8 små streger, der fyldes ud.
- Klar-trinnet viser, hvad man skal have liggende (billede, nødkontakt, rejsemakker, kort/MobilePay). "Ikke endnu" blokerer ikke; den siger, hvornår det skal bruges. Pas er ikke med: hendes formularer spørger ikke om det.
- Felter, der kan regnes ud, spørges ikke om: alder ved afrejse regnes fra fødselsdato og ankomst. Spansk og sprogskole vises kun ved Peru og Ecuador (hendes formular skriver det selv under feltet).
- Mangler et svar, bliver feltet orange med "Der mangler ét svar her", aldrig rødt og aldrig før man trykker Videre.
- Byen udfyldes ikke ud fra postnummeret: Dataforsyningens adresse-API kræver nu en nøgle (svarede 401, 10/12).
- Den gule knap "Skitse: udfyld trinnet med et eksempel" er kun til præsentationen og skal fjernes, før noget går live.
- Variant B (kun det nødvendige før depositum, resten bagefter) afhænger af, om partnerne kan godkende uden alle oplysninger. Spørg Sanne.
- Tjek hele forløbet med vaerktoej/tjek_booking.js (pc og telefon, alle trin, fejlbesked, tak-skærm).
- "?"-hjælp (10/12): et lille rundt "?" ved spørgsmål, man tøver ved. Tryk (ikke mus over, så det virker på telefonen) viser én linje; tryk igen lukker. Teksterne er kun hendes egne: straffeattest (FAQ: på engelsk ved ankomst, især med udsatte børn, bestilles online på 1-5 dage), afbestillingsforsikring (formularen: tjek egen forsikring, gebyr 100 kr. ved fortrydelse), flybilletter (flydetaljer-siderne: afhentning gratis ved fly gennem dem, ellers 300 kr. pr. person).
- Faste små hjælpelinjer under felter, hvor alle har brug for dem: praktik ("skriv, hvad du studerer", fra formularen), billede (iPhone-billeder er fine), rejsemakker.
- Under 18: hendes FAQ-regel (kun sammen med en forælder eller værge) med "Ring til os". Hun har ingen side om familierejser, som vi kan linke til (ikke fundet i den gamle side).
- Billeder: HEIC fra iPhone tages imod; kan browseren ikke vise det, vises filnavnet med ✓. Den rigtige side skal omdanne HEIC på serveren (hendes formular afviser det i dag).
- Nej til helbred eller straffeattest: "Ring til os" indtil Sanne har sagt, hvad der skal ske. Spørg hende.
- Tjek ?-hjælp, under 18 og billede med vaerktoej/tjek_booking_hjaelp.js.

## Projektsiden som skabelon (10/12)
- projekt.html?id=<projekt> bygger siden for alle 64 projekter. Børnehjem i Kenya er det håndlavede eksempel og vises som i HTML'en.
- Teksterne er Save a Hearts egne, ordret fra den gamle side: introen under overskriften og de sammenfoldede afsnit. De hentes af vaerktoej/lav_projekttekst.py til js/projekttekst.js (ret aldrig filen i hånden). Pladsholdere som "se med her: LINK" springes over. Afsnittet "Tilmelding" springes over, fordi det beskriver den gamle tilmelding.
- Rækkefølge: Om projektet, arbejdsopgaver, indkvartering (id bolig), pris (tabel fra data + med/ikke med), Godt at vide (praktisk info delt pr. emne, fly og forsikring, kursus, rabataftaler) og til sidst billeder fra projektet og landet.
- Faktakortene regnes ud fra data: by og land, uger og ankomstdag (kun når alle datoer er samme ugedag), pris fra, bolig, krav (alder hvis den står der).
- Projekter uden priser (Zambia) viser "Pris: spørg os", og knappen bliver "Spørg om pris" (mail).
- Tjek alle 64 sider med vaerktoej/tjek_projektsider.js.

## Projektsiden sælger med billeder, teksten foldes (10/12)
- Under toppen: et billedbånd med 5 billeder (pc: ét stort og fire små, telefon: swipe). Mellem de lange afsnit: ét bredt billede uden billedtekst (Oscar 10/12: "Fra Peru" under hvert billede så fjollet ud).
- Billederne vælges af vaerktoej/vaelg_projektbilleder.py: projektets egne og landets fra frivilliges rejsehistorier (billedreglen), skarpeste først, højst 10 pr. land. Tomme rum, kontorbilleder, uskarpe selfies og lysbilleder er fravalgt i vaerktoej/fravalgte-billeder.txt. Nye billeder ses igennem, før de kommer med.
- Lange afsnit viser første afsnit og har resten under "Læs mere". Teksten står stadig i siden, så Google læser den (Google: ingen foretrukken længde, og sammenfoldet tekst tæller fuldt på mobil).
- "Med i prisen" er tre kategoribokse (Oscar 10/12: "større kategorier og så nogle flotte bokse"): Sikkerhed (lokal hjælp døgnet rundt, kick-off kursus, dansk kontaktperson, dansk nødnummer) i blomme som den vigtigste, Bolig og mad, Hjælp før og efter. Hver boks har ikon, titel, én linje og flueben. På telefon swipes boksene. "Det betaler du selv" står under som grå mærker. Kategorier og korte navne er vores ord og skal godkendes af Sanne.
- Galleriet "Fra frivillige i <land>" kører stille i ring (ca. 30 px i sekundet) og stopper, når musen er over eller fingeren på. Slået fra ved "reducer bevægelse". Vises kun, når der er mindst 3 billeder tilbage.
- Sideskift toner blødt, også når skitsen åbnes som fil (js/side.js, klassen fil-ud/fil-ind). Test altid sådan, Oscar åbner den: fra genvejen på skrivebordet.

## Fødselsdato og køn i bookingen (10/12)
- Fødselsdato er ét tal-felt "DD / MM / ÅÅÅÅ" med taltastatur på telefonen (Mobbin: adidas, Tolan, Wealthsimple). Skråstregerne kommer selv, sletning springer over dem, autoudfyld i andet format pænes op, og en dato der ikke findes (fx 31/02) giver "Tjek datoen". Ingen kalender: man bladrer ikke 20 år tilbage.
- Køn: Kvinde, Mand, Ønsker ikke at oplyse (Oscar 10/12). Hendes nuværende formular har kun Female/Male. Spørg Sanne, om kønnet bruges til at fordele værelser.

## Fejlbeskeder i bookingen (10/12)
- Hver fejl står under sit eget felt og siger, hvad der er galt (Oscar 10/12): "Det ligner ikke en e-mail. Skriv den som navn@mail.dk.", "Skriv et telefonnummer med mindst 8 tal.", "Et postnummer er 4 tal, fx 8600.", "Den dato findes ikke ...", "Vælg en af mulighederne.", "Sæt kryds for at gå videre." Ved afkrydsning står fejlen under linjen.
- Et udfyldt felt tjekkes, når man forlader det. Fejlen forsvinder, så snart feltet er i orden. Nederst står kun "Ret de 2 felter, der er markeret."

## Trin 8 og takskærmen (10/12)
- Trin 8 larmede: tre ja/nej-spørgsmål om tilbud er nu én liste "Skal vi sende dig et tilbud?" med kryds (intet kryds = nej), og "Hvordan hørte du om os?" er én rullemenu i stedet for 7 knapper. Afbestillingsforsikringen er stadig et ja/nej, fordi den har en pris og ikke kan tilføjes senere.
- Takskærmen henter billedet fra det bookede projekt øverst, viser en "billet" (projekt, ankomst, længde, depositum), "Det sker nu" som tidslinje og knapperne "Se dit projekt igen" og "Til forsiden".

## Fakta kun fra hendes egen tekst (Oscar 10/12: "DET MÅ DU ALDRIG ... du aldrig må gætte om sådan her ting")
- Alt, der lover noget (med i prisen, mad, bolig, afhentning, priser, frister, krav), bygges kun fra Save a Hearts egen tekst. Hvert punkt har sin kilde med som `data-kilde` (hendes sætning).
- En kort form må aldrig fjerne et forbehold. Fejlen 10/12: "Måltider som beskrevet" blev til "Mad", men i Peru er mad ikke med i fælleshuset.
- Siger hendes tekst to ting, vælger vi ikke. Punktet får "Skitse, spørg Sanne" (fx afhentning i lufthavnen på 7 projekter: med i prisen ifølge listen, 300 kr. ifølge Ankomst).
- `node vaerktoej/tjek_fakta.js` køres efter hver ændring af projektsiden. Det fejler, når et punkt mangler kilde, når kilden ikke står i hendes tekst, når en kort form ikke står på listen over godkendte, eller når et forbehold (gebyr, ikke inkluderet) ikke vises. Nye korte former skrives ind i GODKENDT i scriptet med en kilde.

## Praktik (10/12)
- Oscar 10/12: en sygeplejestuderende skal kunne finde praktik. Menuen "Praktik" fører til praktik.html. Her vælger man "Hvad læser du?" og ser de praktiksteder, der passer.
- Hvilke projekter og fag står i js/praktik.js, og hvert projekt har hendes sætninger med. Et fag kommer kun med, når en sætning nævner det. Siger sætningen bare "sundhedsfaglig uddannelse", tæller stedet for alle sundhedsfag. Nævner den intet fag, står der "spørg os".
- Projektkortene får mærket "Praktik", og projektsiden får boksen "Kan bruges som praktik for ...", skrevet som hun selv gør: "medicin-, sygeplejerske- og jordemoderstuderende".
- tjek_fakta.js tjekker også praktik: at sætningerne står ordret, nævner praktik og nævner hvert fag.
- Afhentning i lufthavnen står på alle projekter som "Afhentning i lufthavnen*" med "* Gratis, når du booker fly gennem os. Ellers koster afhentningen 300 kr. pr. person." (Oscar 10/12, og hendes side fly-og-forsikring).
- Siger teksten både "særligt relevant for" og "Vi godkender udelukkende", vinder "udelukkende" (Oscar 10/12).
