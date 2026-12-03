# Vergleich vorher / nachher (Runde 3)

Gleiche Anfrage, gleicher Kontext. **Vorher** = Skill vor Runde 2, **Nachher** = Skill nach Runde 2. Bewertet blind (Prüfer wusste nicht, welche welche ist). Die verbliebenen Schwächen der Nachher-Antwort sind danach im Skill behoben worden (Runde 3).

| Fall | vorher | nachher |
|---|---|---|
| „mach das premium mit animationen und feedback“ | 6 | **9** |
| „secret ei alle 5 min“ | 6 | **8.5** |
| „wie soll das ei aussehen und das öffnen“ | 6.5 | **8.5** |
| „box pvp premium, jeder kill, nicht überladen“ | 6 | **8** |

---

## Fall 1: „mach das premium mit animationen und feedback“ – 6 → 9

**Kontext:** Sein Steal-Sim steht: Lane mit laufenden Wesen, 8 Podeste pro Basis, Kauf per Button-Stand, Geld-Anzeige unten links, sonst Fortnite-HUD. Feedback heute: ein Kauf-Sound, Zahl springt hart um, Wesen erscheint einfach auf dem Podest. D1 31 %, 1.6 Sessions/Tag.

**Deine Nachricht:** „das fühlt sich voll langweilig an, mach das premium mit animationen und feedback und so, jeder click muss sich geil anfühlen“

**Was an der Nachher-Antwort noch schwach war (jetzt im Skill behoben):**

- **Zu lang** (~6 KB, mehr als ein Bildschirm, 7 Momente). → *Fix:* Längen-Deckel: erste Antwort = Diagnose + max. 3 Momente voll, Rest als eine Zeile.
- **Scope-Creep:** Klau-Moment mit „RUN!!“ als Text in der Bildschirmmitte – hast du nicht gefragt. → *Fix:* Mitte-Text braucht deine eigenen Worte, ein Genre-Vorbild reicht nicht.
- **Kein „wie schärft das dein aber“** für die bestehende Map. → *Fix:* Pflichtzeile bei bestehenden Maps.
- **HUD nicht pro Element aufgelistet** (nur „0 neue“). → *Fix:* Gate 4 verlangt Liste nativ/custom pro Element.

### VORHER

> Verstehe, du hast recht. Gerade kriegst du für einen Kauf nur einen Sound, die Zahl springt und das Wesen ist einfach da. Wo was passieren sollte, fehlt Bewegung, und genau das fühlt sich tot an. Am Loop fass ich nichts an, D1 31 % und 1.6 Sessions/Tag sind gut. Ich mach nur den Feel-Pass: Bewegung, Sound, Zahlen und dass sich die Welt sichtbar verändert. Neue HUD-Elemente, Bloom, Partikel, Screen-Flash oder Shake kommen nicht rein.
>
> **Was ich bau, pro Moment:**
>
> **1. Kauf am Button-Stand** (das Herzstück)
> - 0-100 ms: Knopf dippt 4 cm und federt zurück, Klick plus steigender 2-Ton-Chime, Preis-Schild flippt grün
> - Geld unten links: rotes „-$X" poppt daneben, die Zahl rollt in 300 ms runter statt zu springen
> - 250-700 ms: das Wesen fällt aus ~2,5 m aufs Podest, mit Squash beim Aufprall, einem kleinen Dust Poof und einem Thud. Danach poppt das „$/s"-Label und der Lichtstreifen am Podest geht an
> - ~1 s: „+$X/s" kurz am Podest, der nächste Preis auf der Lane pulst einmal
> - Seltene Wesen (falls du Rarities hast) kriegen eine längere Version mit eigenem Stinger und sind etwas größer, ohne Strahlen
>
> **2. Geld-Anzeige**
> Die Zahl rollt immer (500 ms). Bei aktiven Gewinnen bounced sie auf 1.08, beim passiven Tick nicht. Mehrere Gewinne innerhalb 1 s werden zu einem „+X" zusammengefasst. Es kommt keine neue Zeile dazu.
>
> **3. Zu teuer**
> Der Knopf dippt trotzdem, dazu ein leises „nope" aus 2 fallenden Tönen. Das Preis-Schild wackelt rot und am Stand steht kurz „Need $1.2K more". Ein Klick bleibt nie stumm.
>
> **4. Steal**
> - Beim Halten steigt ein Ton, das Wesen hebt sich über den Kopf
> - Kommt es an, gibt's ein Drop-in auf deinem Podest mit einem größeren Sting
> - Das Opfer hört sofort beim Hold-Start einen 2-Ton-Alarm und das Basis-Licht pulst. Danach bleibt ein roter Podest-Rand mit „STOLEN by {name}" stehen, ohne roten Screen
>
> **5. Welt lebt im Leerlauf**
> Die Wesen auf der Lane wippen 2-4 cm, jedes zeitversetzt (über Material, kostet nix). Preise, die du dir leisten kannst, „atmen", und dein nächstes leeres Podest atmet auch. So ist das nächste Ziel immer sichtbar.
>
> **Sounds:** ~10 kurze Cues (≤ 0,5 s) mit 2-3 Varianten und Pitch-Ketten, höchstens 2 gleichzeitig, und alles funktioniert auch mit Musik aus. Ich fang mit der Creative-Library an, eigene WAVs kannst du jederzeit tauschen.
>
> **Technik kurz:** Alles ist vorplatziert und versteckt, über `animation_controller` mit Easing, nichts wird zur Laufzeit gespawnt. Das Geld wird zuerst gespeichert, danach läuft die Animation, damit sie nie die Economy blockiert. Der erste Frame ist der schnellste, so fällt der Verse-Ping nicht auf. Dauerbewegung läuft über Materialien, damit der Server bei 4-8 Spielern ruhig bleibt.
>
> **Ablauf:**
> 1. Zuerst bau ich nur den Kauf komplett (Stand → Drop-in → Geld) und schick dir einen 60-fps-Clip mit Sound. Du sagst ja oder nein.
> 2. Danach rolle ich es auf alle 8 Podeste, auf „zu teuer", Steal und den Lane-Idle aus.
> 3. Dann mach ich den Premium-Check mit frischem Account. Ziel: mindestens 12 belohnte Momente in Minute 1, kein Klick ohne Bewegung und Sound, keine Phase über 3 s, in der nichts auf dich reagiert, und es läuft auch auf Low ohne Hitch.
>
> Der Editor ist gerade nicht verbunden. Mach UEFN mit dem Projekt auf, dann lese ich STATUS und fang mit dem Kauf-Moment an.


### NACHHER

> Verstanden. Gerade antwortet jeder Kauf auf einem einzigen Kanal (Sound), während die Zahl springt und das Wesen einfach da ist. Premium heißt: **jede Eingabe antwortet in ≤ 100 ms auf mindestens 2 Kanälen, und einer davon ist Bewegung des Dings, das du anfasst.** Ich mache das über Bewegung, Sound, Zahlen und Weltänderung. Kein Bloom, kein Blur, keine Strahlen, kein Screen-Flash, keine Partikel pro Pickup. Dein Look und dein Licht bleiben, wie sie sind.
>
> **Wie es die Großen machen:** STEAL THE BRAINROT (450.098 Spieler/Tag, D1 58 % / D7 48 %, 3,98 Sessions/Tag) zeigt ein rotes „-$906 B“ direkt über dem Geld, und über jedem Wesen steht ein Label-Stack mit Name, Seltenheit, $/s und Preis. GO UP FOR BRAINROTS (215.121/Tag, 59 / 54, 6,15 Sessions) schreibt „Collect $129.3 Sx“ als Text auf den Boden des Pads. Beides hab ich mir in den Frames angeschaut.
>
> **Pro Moment: was heute tot ist und wie ich es baue**
>
> 1. **Button-Stand drücken** (heute: nur der Sound)
>    - Der Button taucht 3–5 cm bzw. auf 0,92 ab, in 60 ms EaseOut. Beim Loslassen federt er auf 1,04 und in 120 ms zurück auf 1,0.
>    - Emissive +1 für 150 ms.
>    - Dazu ein Klick ≤ 120 ms in 3 Varianten (±1 Halbton) und ein 2-Ton-Kaufsound, 250 ms, steigend.
>    - Tools: `animation_controller` am Button-Prop, MI-Swap, Audio Player.
> 2. **Geld** (heute: springt hart um)
>    - Beim Kauf erscheint ein rotes „-$X“ am Geld: Pop-in 120 ms (Back out), 500 ms stehen, 200 ms Fade. Das Geld rollt in 300 ms runter.
>    - Aktive Gewinne rollen in 500 ms (Quad Out) hoch und geben einen Bounce auf 1,08 (120 ms hoch, 140 ms zurück).
>    - Das passive Einkommen pro Sekunde rollt auch, aber ohne Bounce. Den Bounce gibt es nur, wenn du selbst was getan hast.
>    - Alle „+X“ innerhalb von 1 s werden zu einer Zeile zusammengefasst.
>    - Tools: Verse-UI `SetText` mit ~20 Schritten/s; den Bounce per UMG-Binding (das prüfe ich im Test).
> 3. **Wesen kommt aufs Podest** (heute: erscheint einfach)
>    - Das Lane-Wesen hebt in 200 ms (EaseOut) ab und geht dann raus: auf 1,1 in 60 ms, dann in 140 ms (EaseIn) auf 0,05.
>    - Auf dem Podest fällt es aus 2,5 m in 300 ms (EaseIn) und squasht: 1,15/1,15/0,85 in 80 ms → 0,95/0,95/1,06 in 90 ms → 1,0 in 60 ms. Der Pivot liegt unten.
>    - Dazu ein Dust Poof aus einem geparkten VFX Spawner und ein Thud (200 ms).
>    - Danach poppt das $/s-Label, ein grünes „+$X/s“ steht 2 s, und das Podest-Material geht eine Emissive-Stufe hoch.
> 4. **Kein Geld**
>    - Der Button taucht trotzdem ab. Dazu ein leises „Nope“ aus 2 fallenden Tönen (≤ 200 ms).
>    - Das Preisschild am Stand wackelt ±3 cm (6 Keys à 50 ms), und das Geld wird einmal rot.
>    - Kein Dialog, kein Angebot.
> 5. **Leerlauf**
>    - Die Wesen auf den Podesten wippen 2–4 cm mit 1,5–2,5 s Periode, per Material-WPO mit zufälliger Phase. Das ist clientseitig und kostet nichts.
>    - Das nächste leere Podest atmet: Emissive 0,6 + 0,4·sin.
>    - Das Preislabel des nächsten bezahlbaren Wesens in der Lane pulsiert einmal grün.
> 6. **Gewinn fliegt zum Zähler**
>    - 3–8 Icons fliegen in 400–700 ms (ease-in-out) zum Geld, mit 40–60 ms Abstand. Bei jeder Ankunft gibt es ein „Tink“ ≤ 80 ms und einen Bounce.
>    - Die Tinks steigen als Kette: Playback Speed 1,000 / 1,122 / 1,260 / 1,498 / 1,682 / 2,000. Nach 0,8 s Pause geht's zurück auf den ersten Ton.
> 7. **Klauen**
>    - Hold 0,8 s mit steigendem Ton, dann hebt sich das Wesen in 200 ms über den Kopf, und oben in der Mitte steht 1,5 s lang „RUN!!“ (so wie bei Steal An Egg im Frame).
>    - Abgeliefert: Drop-in wie in Punkt 3 plus ein größerer Sting.
>    - Der Bestohlene hört beim Start des Holds einen 2-Ton-Alarm. Kein roter Screen, kein Shake.
>
> **Was Fortnite nicht kann**
> - Kein Hit-Stop, keine Controller-Vibration.
> - Verse reagiert immer einen Roundtrip zu spät. Deshalb ist der erste Frame jeder Animation der schnellste (Pop/EaseOut), und der Klick-Sound hängt direkt am Button-Device.
> - Die Wirtschaft wird zuerst gespeichert, die Animation läuft danach in `spawn{}`. Wer mitten in einer Animation leavt, verliert nichts.
> - Budget: ≤ 30 animierte Actors in Sicht, davon ≤ 8 Dauerschleifen. Alles wird geparkt und gepoolt, kein `SpawnParticleSystem`. Maximal 2 Sounds gleichzeitig.
>
> **Ehrlich zu den Zahlen:** D1 31 % und 1,6 Sessions/Tag liegen unter der Latte für persistente Sims (D1 ≥ 40 % und ≥ 2,0 Sessions). Feel allein holt das nicht. Feel macht die erste Session besser, aber zurück kommen die Leute wegen Uhren und anderer Spieler. In deiner Beschreibung sehe ich keine Uhr in der Welt, keinen garantierten Rare-Spawn für alle, keinen Daily-Code, keine Offline-Einnahmen und keine Wochen-Show. Ich gehe davon aus, dass das alles fehlt.
>
> **Ablauf:** Zuerst baue ich den Kauf-Moment komplett (Punkte 1–3, 6), nehme ihn mit 60 fps und Ton auf und schicke dir den Clip. Danach rolle ich den Rest aus und mache den Premium-Pass:
> - 0 stumme Inputs
> - jede Zahl rollt
> - jeder Kauf ändert in 1 s die Welt, sichtbar aus 10 m
> - in Minute 1 mindestens 12 belohnte Events
> - keine Strecke über 3 s ohne Reaktion
>
> Optional: eine „NEXT RARE 12:00“-Uhr an der Lane-Spawn-Stelle, alle 15 min (UTC), mit Fair-Regel. Das ist der erste Haken für die 2,0 Sessions.
>
> ```
> Gate-Log
> 1 Satz:    Kauf und klau Wesen (für Geld auf deinen 8 Podesten).
> 3 Markt:   STB 450.098/Tag, D1 58 / D7 48, 3,98 Sess.; Steal An Egg 140.245/Tag, 46 / 32, 2,32 Sess. [Frames: juice_craft/RF_HLqNWwPg_f2, brainrot_sims/04, 06]
> 5 Tempo:   Kauf-Feedback 1 Kanal -> 4 (Dip, Sound, Zahl, Drop-in); Zahl springt -> rollt 500 ms; Ziel ≥ 12 belohnte Events in Minute 1
> 4 HUD:     neue Elemente 0; Deltas am bestehenden Geld, Mitte frei bis auf „RUN!!“ 1,5 s
> 9 Check:   Premium-Pass §9 auf 60-fps-Capture mit Ton (noch offen, kein Editor dran)
> 10 Launch: D1 31 % / 1,6 Sess. gegen 40 % / 2,0 -> drunter, fehlende Haken: Uhr, Rare-Spawn, Code, Offline, Show (Annahme)
> Scope:     neu sichtbar: „-$X/+$X“ [Genre-Frame STB], Icon-Flug [Genre: Coins zum Zähler], „RUN!!“ [Genre-Frame Steal An Egg]; Angebot: Rare-Uhr an der Lane
> ```


---

## Fall 2: „secret ei alle 5 min“ – 6 → 8.5

**Deine Nachricht:** „bau so ein secret ei alle 5 min mit timer das jeder haben will und keiner will dass es wer anders kriegt“

**Was an der Nachher-Antwort noch schwach war (jetzt im Skill behoben):**

- **Zu viele Extra-Systeme gestapelt** (Splitter, WON-Ring, doppelter Neuling-Splitter, 2-h-Angebot, Pity). → *Fix:* Kern-Set festgelegt: 1 Aufhol-Regel + 1 Cooldown, mehr nur auf Wunsch.
- **Doppelte Uhr:** HUD-Timer oben links *und* Welt-Board. → *Fix:* Uhr nur in der Welt.
- **Ei-Optik-Block zu lang** im ersten Wurf. → *Fix:* Objekt-Brief erst auf Nachfrage.
- Kein „schärft das aber“-Satz (wie oben).

### VORHER

> Geil, das ist genau der richtige Hebel. Es geht nicht ums Ei, sondern darum, dass Mia es sonst kriegt. Eins vorweg, ehrlich: Das Ei allein hält keinen. Break The Egg hat alle Uhren drin (6.737/Tag, D1 36 % / D7 13 %), aber der Loop dahinter ist schwach. Funktionieren tut's nur, wenn das Ei in deine Basis kommt und dir jemand es wieder abnehmen kann. So machen's die Vorbilder: Steal An Egg (140.245/Tag, D1 46 % / D7 32 %) und Star Wars Droid Tycoon (97.382/Tag, 59 % / 41 %). Bei Droid gibt's ein Band, seltene Spawns werden angesagt und wer zuerst greift, kriegt's.
>
> So würd ich's bauen (6 Spieler pro Server):
>
> 1. **Uhr:** alle 5 Min. fest nach UTC (xx:00, xx:05 …). Damit zeigt jeder Server dieselbe Zeit und wer zurückkommt, kann sich ausrechnen, wann das nächste kommt.
> 2. **Timer:** In der Welt hängt ein 3D-Board im Hub: „SECRET EGG IN 3:12". Bei 60 s kommt oben in der Mitte kurz eine Zeile „SECRET EGG IN 60s - SKY GARDEN" (max. 8 s, sagt auch wo). Bei 10 s steht eine weiße Lichtsäule auf dem Spawnpunkt, dazu ein Sound. Keine Goldstrahlen und keine tickenden Marker. Dauerhaft kommt nichts ins HUD dazu.
> 3. **Spawn:** einer von 6 festen Punkten im gemeinsamen Bereich, nie in einer Basis, von allen Basen gleich weit weg und nie zweimal hintereinander derselbe.
> 4. **Greifen:** Fortnites eigener Halte-Prompt, 0,8 s. Ein Treffer bricht das Halten ab, also wird sich drum geprügelt.
> 5. **Heimtragen:** Das Ei wird zum Capture Item. Wer es trägt, ist ~15 % langsamer, für alle sichtbar markiert und kriegt „RUN!!". Wird er getroffen, fällt das Ei und er darf es 3 s lang nicht neu greifen.
> 6. **Abgeliefert:** Das Ei kommt auf einen Sockel in der Basis und schlüpft nach 2:00. Der ganze Server sieht das Reveal, das ist der zweite Wartemoment. Was drin ist, wird erst beim Greifen gewürfelt. Die Chancen stehen am Board: Epic 70 / Legendary 25 / Mythic 4,5 / Secret 0,5 %.
> 7. **Keiner holt's:** Nach 30 s ist es weg, mit einem kurzen „GONE"-Puff.
> 8. **Sieger-Sperre:** Wer das letzte geholt hat, darf das nächste nicht greifen. Sonst farmt einer jedes Ei.
>
> **Der Neid-Teil:** Server-Zeilen wie „MIA GOT THE SECRET EGG - steal it before she's home!" und „MIA HATCHED A SECRET …". Feiern tun wir nur den Gewinner, Zeilen gegen den Verlierer gibt's keine.
> **Damit Verlierer nicht leaven:** Wer mitgekämpft hat, kriegt 1 Shard, 5 Shards sind ein eigenes Secret Egg (~25 Min.). Für Neue gilt die ersten 15 Min.: Ihr Ei kann auf dem Heimweg nicht geklaut werden.
> **Kaufen:** Nichts davon ist käuflich, also kein Radar und kein Vorsprung. Würfeln unter Spielern gibt's auch nicht, man gewinnt nur über Speed.
>
> **Technik:** fast alles nativ: Button mit Interact-Zeit, Capture Item Spawner, Capture Area pro Basis, Billboard, Audio Player. Verse macht nur die Uhr, das Würfeln und die Zeilen. Noch ungetestet ist, ob Real Time Clock bzw. der Verse-Zeitaufruf im Live-Server sauber feuern. Das teste ich zuerst.
>
> **Schwachstelle:** Wenn der Hub zu voll ist und die Basen leer stehen, sind 5 Min. zu oft. Dann gehen wir auf 7-10 Min. Das sieht man aber erst beim Test auf einem privaten Code mit 3-6 Leuten.
>
> Frage: In welche Map soll's? In Break and Steal an Egg, da fehlen genau solche Uhren, oder als Herzstück einer neuen Steal-Sim? Danach zeig ich dir als Erstes einen fertig gebauten Spawnpunkt mit Ei, als Screenshot neben einem Bild aus Steal An Egg.


### NACHHER

> Gute Idee, genau so ein Haken hält die Steal-Sims. Wichtig vorweg: Es geht nicht ums Ei, sondern darum, dass es der Typ neben dir nicht kriegt. Die Uhr allein bringt nichts: Break The Egg hat alle Uhren und hängt bei D1 36 / D7 13. Das Ei muss zu einem Gewinn führen, den man an jemand anderen verlieren kann.
>
> Annahme: Das kommt in deine Steal-/Egg-Sim (Basen, 6 Spieler). Für eine PvP-Map wär's was anderes (Drop bei Elim, keine Basis), dann sag kurz Bescheid.
>
> **Ablauf** (alle Zahlen sind Startwerte)
> - **Uhr:** alle 5 min nach UTC (:00, :05 ...), also auf jedem Server gleich. Board im Hub "SECRET EGG IN 3:12" + oben links nur die nächste Uhr.
> - **T-60 s:** eine Zeile oben Mitte, 3 s: "SECRET EGG IN 60s - SKY GARDEN" (sagt, wo).
> - **T-10 s:** Bodenring am Spawn glüht, weiche Lichtsäule in Cyan, Sound. Kein goldener Beam, kein Ticken (hattest du abgelehnt).
> - **Spawn:** 1 von 4-6 festen Punkten in der Mittelzone, ca. 15 m vom Hub-Weg, von allen Basen gleich weit (±10 %), nie zweimal hintereinander derselbe. Liegt 30 s, dann "GONE"-Puff.
> - **Greifen:** 0,8 s halten (Wert von Steal An Egg), ein Treffer unterbricht, also kann man's streitig machen. Der Inhalt wird erst beim Greifen gewürfelt.
> - **Tragen:** Capture Item, Träger 15 % langsamer, Ring am Boden, "RUN!!"-Zeile. Treffer/Tag = Ei fällt, wer's fallen lässt, hat 3 s Sperre.
> - **Abliefern:** auf den Sockel in der Basis, schlüpft nach 2:00 (zweiter Wartemoment, normaler Basis-Lock). Reveal max. 1,5 s, nur das Secret-Tier 2,5-3 s, überspringbar.
> - **Broadcast:** "{NAME} GOT THE SECRET EGG - steal it before they're home!", dann "{NAME} HATCHED A SECRET ...". Nie eine Verlierer-Zeile, max. eine Zeile pro 30 s.
>
> **Fair, sonst kippt's**
> - Gewinner setzt 1 Ei aus ("WON"-Ring).
> - Wer mitgekämpft hat (Ei berührt oder am Träger dran), kriegt 1 Secret-Shard, 5 = eigenes Secret-Ei (ca. 25 min ehrliches Versuchen). Nur danebenstehen zählt nicht (AFK-Regel).
> - Neulinge: 15 min Trage-Schutz, erster Shard zählt doppelt.
> - Nichts Bezahltes am Ei: kein Radar, kein Vorsprung, kein bezahltes Luck. Odds stehen am Board: Epic 70 / Legendary 25 / Mythic 4,5 / Secret 0,5 %.
>
> **Look vom Ei**
> - 80-120 cm (halbe Spielergröße), rund und geschlossen, ein klares 2-Farb-Motiv, sichtbare Naht.
> - Secret = Exotic-Slot: Cyan #6FF0FF mit Hue-Cycle bzw. Galaxy-Schale, die Naht pulsiert langsam, eigener Jingle. Keine Krone, kein Candy.
> - 4-6 vorgeschnittene Schalenteile für den Schlupf, Label max. 2 Zeilen.
> - Odds auf einem echten Board neben dem Sockel, keine schwebende Blase.
>
> **UEFN-Bauliste**
> - Uhr: Verse `floor(UTC / 300)` (Zeit-Call im Digest prüfen), Real Time Clock als Test-Alternative. Board/Timer nur als Anzeige, nie ein Timer pro Server.
> - Pro Spawnpunkt vorplatziert: Ei-Prop (geparkt), Button mit Interact Time 0,8 s, Capture Item Spawner, VFX Spawner, Audio Player. Nichts zur Laufzeit spawnen.
> - Capture Area pro Basis -> Sockel. Movement Modulator für den Slow (prüfen). HUD Message für die Zeilen.
> - Verse `hook_secret_egg`: Slot, Spawnpunkt per Hash, T-60/T-10, Despawn, Gewinner-Sperre, Shards im Save.
>
> **Risiko und was du nachstellst:** Hub voll, Basen leer -> 7-10 min. Keiner läuft hin -> Spawn näher an den Hub. Einer gewinnt > 40 % in 30 min -> 2 Eier aussetzen. "Secret" kommt nicht in den Titel (Median D1 12 bei Inseln ab 1.000 Spielern/Tag).
>
> Angebote: Garantie-Ei für alle alle 2 h (für die, die nie gewinnen) · sichtbarer Pity-Zähler am Board.
>
> Nächster Schritt, sobald der Editor dran ist: ein Spawnpunkt mit Ei, Ring und Board als Look-Slice, Still neben den Steal-An-Egg-Frame, dann 3-6 Leute auf privatem Code mit Stoppuhr.
>
> ```
> Gate-Log
> 1 Satz:    (Annahme) Es ist Steal an Egg, aber alle 5 Minuten jagt der Server ein Secret Egg.
> 2 Fit:     Halten/Tragen/Abnehmen = Button mit Haltezeit + Capture Item, native; Verse nur Uhr, Wurf, Shards -> FFS der Map bleibt
> 3 Markt:   Steal An Egg 140.245 Spieler/Tag, D1 46 / D7 32, 2,32 Sessions [Frame: brainrot_sims/06 carry RUN];
>            GO UP FOR BRAINROTS 215.121, D1 59 / D7 54, 6,15 Sessions, 4 Uhren am Hub-Board [Frame: brainrot_sims/03];
>            bleibt nicht: Break The Egg 6.737, D1 36 / D7 13, 1,76 Sessions - Uhren ohne Loop
> 4 HUD:     +1 (Timer oben links, nur nächste Uhr; 0, wenn schon eine da ist) + 1 kurze Zeile oben Mitte; Sim-Budget 8; Mitte frei
> 5 Tempo:   Warnung 60 s, Greifen 0,8 s, Liegezeit 30 s, Schlupf 2:00, Reveal <= 1,5 s
> 7 Wiederkommen: 5-min-Uhr da; Tages-Uhr kommt von der Map (Daily), sonst Angebot 2-h-Ei; fair: Gewinner setzt aus, Shards, Neulingsschutz 15 min, nichts Bezahltes
> Scope:     neu sichtbar: Ei, Spawn-Ring, Board + Timer, Zeilen [owner: "secret ei ... mit timer"]; T-10-Lichtsäule [owner: "das jeder haben will" -> muss man finden];
>            Shards, WON-Ring [Fair-Regel Gate 7]; Sockel = vorhandener Basis-Sockel. Angebote: 2-h-Ei, Pity-Zähler
> ```


---

## Fall 3: „wie soll das ei aussehen und das öffnen“ – 6.5 → 8.5

**Deine Nachricht:** „wie soll das ei aussehen und das öffnen bei meiner pet sim, soll so krass sein wie bei pet simulator aber halt fortnite“

**Was an der Nachher-Antwort noch schwach war (jetzt im Skill behoben):**

- **Timings gehen nicht auf:** Legendary „max 1,5 s“, aber die Schritte ergaben mehr. → *Fix:* Reveal-Zeitleiste, die aufaddiert (600+200+150+200+350 = 1500 ms).
- **Widerspruch:** Pity im Gate-Log als gesetzt, gleichzeitig als Angebot. → *Fix:* Angebote dürfen nichts wiederholen, was schon drin ist.
- **Zu lang** (~6,4 KB). → *Fix:* Längen-Deckel.

### VORHER

> Kurz vorweg: Bei Pet Sim kommt das "krass" nicht von den Lichtstrahlen. Es kommt vom Aufbau: das Ei wackelt immer stärker, kurz ist es still, dann ploppt das Pet groß raus, die Seltenheitsfarbe ist sofort klar, "New!" steht dran und der ganze Server sieht den Callout. Das bauen wir 1:1 nach, aber in der Welt am Stand. Den Bildschirm-Kram von Bubble Gum Sim (Ei mitten im Screen, Strahlen, Regenbogen-Rand) lassen wir weg. Das wirkt bei dir billig, und in Fortnite gibt's dafür auch keinen sauberen Weg.
>
> **Das Ei**
> - Ein Wahrzeichen statt eines Deko-Eis: 1,6–2,2 m hoch auf einem 40-cm-Sockel. Daneben wirkt der Spieler klein.
> - Eine geschlossene, runde Form mit genau einem kräftigen Motiv (3 große Punkte, ein Band oder Chevrons) und einer sichtbaren Naht, wo es aufbricht.
> - Lack-Oberfläche: 60 % der Schale in der Tier-Farbe, der Rest weiß oder dunkelgrau. Dazu genau ein leuchtendes Detail (Punkte oder Naht), ab Rare pulsiert es langsam. Ab Epic kommt ein Metallband dazu, Mythic bekommt eine Galaxy-Schale. Keine Kronen, nichts Süßes.
> - Im Leerlauf dreht es sich langsam (15°/s). Kann man es sich leisten, wackelt es kurz.
> - Über dem Ei nur 2 Zeilen: Name + Preis. Die Chancen stehen auf einem echten Rahmenschild (120 × 80 cm) neben dem Stand, dazu "Pity 87/120". So kommt nichts davon ins HUD.
>
> **Das Öffnen (am Stand, Zeiten ab Knopfdruck)**
> 1. Das Ei hebt sich 20 cm und dreht sich zu dir.
> 2. Es wackelt immer stärker (4 → 8 → 12 → 15°) und immer schneller, mit einem Klick pro Wackler.
> 3. Ab Rare kommt am Ende Riss-Licht in der Tier-Farbe. Bei Legendary+ geht es Stufe für Stufe hoch, grün → blau → lila → orange, pro Stufe 100 ms und einen Ton höher, bis zum echten Tier. Wir zeigen nie ein höheres Tier und nehmen es dann zurück.
> 4. 200–300 ms Stille, dann der Tier-Sound.
> 5. Die Schale zerfällt in 4–6 Stücke, die wegfliegen und verblassen. Das Pet ploppt raus (0 → 110 → 100 %) und dreht sich einmal. Legendary+ steht 0,5 s lang in 1,3× Größe da, mit "NEW!".
> 6. Unten erscheint der Name in der Tier-Farbe. Ab Legendary geht eine Zeile an alle: "X hatched a MYTHIC!"
> 7. Das Pet hüpft auf seinen Sockel, und dessen Lichtleiste geht in der Tier-Farbe an.
>
> Wie lange das dauert: Common unter 1 s, Rare/Epic ca. 1,5 s, Legendary/Mythic höchstens 1,5 s plus Halten. Nur die 1-in-10.000-Pets bekommen die vollen 2,5–3 s. Ab dem zweiten Ei kann man überspringen. Beim Auto- oder Multi-Hatch laufen die kleinen Tiers parallel in 0,3–0,5 s, nur ab Rare wird unterbrochen.
>
> Technik: Knopf am Stand, VFX Spawner und Audio Player pro Stand fest platziert, Wackeln und Schalenstücke als Keyframe-Animation. Kein Vollbild, kein Flash, kein Bloom, Kamera-Shake aus.
>
> **Ehrlich:** Den Kamera-Zoom von PS99 bekommen wir pro Spieler nicht sauber hin (Instigator-Sequenzen sind verbuggt). Deshalb muss die ganze Wucht vom Ei selbst kommen, von Bewegung, Größe und Sound.
>
> **Noch wichtig:** Das Öffnen allein hält keinen. MONSTER COLLECTION (29.690 Spieler/Tag, D1 63 % / D7 50 %) und Steal An Egg (140.245/Tag, 46 % / 32 %) halten die Leute, weil das Pet danach für dich arbeitet. Break The Egg hat ähnliche Eier, aber D7 13 %.
>
> Als Nächstes würde ich einen Stand bauen, mit einem Ei in 3 Tiers und dem kompletten Öffnen. Den schicke ich dir als Client-Still neben dem Referenzbild, dazu 2–3 Ei-Motive nebeneinander zum Auswählen. Ich nehme den Fortnite-Premium-Look ("aber halt Fortnite"). Willst du den bunten Toy-Look wie MONSTER COLLECTION, sag Bescheid.
>
> Eine Frage: Welches Thema haben deine Pets? Danach richtet sich das Ei-Motiv.


### NACHHER

> Ich hab mir die Hatches von Pet Sim 99 angeschaut, außerdem die von BGSI und die von den beiden Fortnite-Pet-Sims, bei denen die Leute wirklich wiederkommen. Kurz gesagt: Das Krasse bei Pet Sim kommt nicht vom Licht. Es kommt vom Aufbau, also Wackeln, kurze Pause, dann knallt die Seltenheitsfarbe, dazu Sound, „New!“ und die Meldung an alle im Server. Genau das übernehmen wir, nur in der Welt statt auf dem Bildschirm.
>
> Vorher zwei Annahmen, weil ich deine Map nicht kenne: Man schlüpft direkt am Eier-Stand, und die Pets verdienen danach weiter (sonst bleibt keiner). Als Look nehme ich Fortnite-Premium, weil du „aber halt Fortnite“ geschrieben hast.
>
> **Das Ei (am Stand)**
> - **Größe:** 160–220 cm auf einem 40-cm-Sockel. Das ist so groß wie dein Skin oder größer, man erkennt es also von Weitem. Kleine, detailreiche Eier verlieren gegen große mit einem klaren Muster (siehe BGSI).
> - **Form:** geschlossen und rund, mit einem fetten Zwei-Farben-Motiv pro Ei-Sorte (3 Punkte, Band oder Zacken). Man sieht eine Naht, wo es aufgeht. Die Schale ist vorab in 4–6 Stücke geschnitten, für das Aufplatzen.
> - **Material:** Lack mit Roughness 0.35–0.45. 60 % der Schale sind in der Farbe der Ei-Stufe, der Rest weiß oder anthrazit. Nur ein Teil leuchtet (Naht oder Punkte, Emissive 2–4). Ab Rare pulsiert es langsam.
> - **Bewegung:** Das Ei dreht sich langsam (15°/s). Wenn du es dir leisten kannst, wackelt es leicht – das zieht dich zum Stand.
> - **Beschriftung:** über dem Ei nur Name + Preis. Die Odds stehen auf einer echten Tafel neben dem Stand (120 × 80 cm), nicht in einer schwebenden Sprechblase wie bei PS99. Ein gesperrtes Ei bekommt Kette + Schloss.
> - **Pets:** glatte, abgerundete Vinyl-Toy-Form. Bitte keine Würfel mit Riesenaugen, die sehen neben einem Fortnite-Skin wie Platzhalter aus.
> - **Seltenheit:** Fortnite-Farben, also grau / grün / blau / lila / orange / gold. Mythic zusätzlich mit Galaxy-Material, sonst verschwimmt es auf dem Handy mit Legendary. Die Pets werden pro Stufe größer: Common 120 cm, Rare 140, Epic 155, Legendary 180, Mythic 240. Gold/Rainbow ist ein Materialtausch auf demselben Mesh, wie bei PS99.
>
> **Das Öffnen (Zeit ab Knopfdruck bis das Pet in voller Größe steht)**
> - **Common/Uncommon, max. 1,0 s:**
>   1. Ei hebt sich 20 cm.
>   2. 2 Wackler mit je einem Klick.
>   3. Schale platzt in 4–6 Stücke, die fallen und verblassen.
>   4. Pet ploppt auf 0 → 110 → 100 % und dreht sich einmal.
> - **Rare/Epic, max. 1,5 s:**
>   1. 3 Wackler, die immer stärker werden (5 / 8 / 12°).
>   2. Am Ende leuchtet die Naht in der Farbe der Stufe, der Ring am Sockel pulsiert.
>   3. Eigener Sound für die Stufe, Name kurz in der Stufenfarbe.
> - **Legendary/Mythic, auch max. 1,5 s:**
>   1. 3 Wackler, dann 0,2 s Stille.
>   2. Das Licht an der Naht geht die Stufen hoch: grau → grün → blau … bis zur echten Stufe, alle 100 ms eine Stufe und jedes Mal einen Ton höher. Das ist dein Pet-Sim-Moment.
>   3. Pet ploppt auf das 1,3-Fache, bleibt 0,5 s so, dazu „NEW!“.
>   4. Accolade und Meldung an den Server: „X hatched a LEGENDARY …“.
>   5. Wichtig: nie eine höhere Stufe zeigen und dann zurücknehmen.
> - **Secret (1 zu 10.000+), 2,5–3 s:**
>   1. 1,2 s Aufbau, 0,3 s Stille.
>   2. Der Lichtstreifen am Stand läuft durch alle Stufen und endet im Galaxy-Material.
>   3. Eigener Jingle, große Accolade, Server-Meldung mit den Odds.
> - **Danach:** Das Pet läuft zu seinem Sockel. Das passiert erst nach der Zeitgrenze, du kannst also schon wieder spielen.
> - **Schneller öffnen:** Ab dem zweiten Ei überspringt ein zweiter Druck direkt zum Ergebnis. Beim Multi-Hatch laufen alle Stände parallel und die höchste Stufe kommt zuletzt.
>
> **Was du von Pet Sim nicht übernimmst:** Ei im Bildschirm, Strahlen, Regenbogen-Vignette, Flash (das ist der BGSI-Frame) und Hatches über 3 s. Das ist genau der Bloom- und Clutter-Look, den du abgelehnt hast, und in Fortnite wirkt es billig. Licht gibt es nur am Objekt (Emissive für 0,5 s von 2 auf 4), nie auf dem Bildschirm.
>
> **Bauweise:**
> - Pro Stand ein geparkter VFX Spawner und ein Audio Player.
> - Die Schalenstücke und das Aufploppen per Verse-Prop-Animation (MoveTo mit Skalierung).
> - Der Name über das HUD-Message-Gerät, max. 2 s. Accolades-Gerät ab Legendary.
> - Das Nachgeben des Knopfs und der Klick kommen direkt vom Button-Gerät, weil Verse einen Ping zu spät ist.
> - Hit-Stop oder Vibration gibt es in Fortnite nicht. Den Effekt holen wir über die Pause vor dem Reveal und den Sound.
>
> **Geld:** Eier nicht für V-Bucks verkaufen. Ein bezahltes Ei zählt als Paid Random Item: Odds vor dem Kauf am Stand, `PaidRandomItem`-Flag, für eingeschränkte Spieler gesperrt. Bezahltes Luck verkaufen wir nicht. Besser sind feste Pässe, wie MONSTER COLLECTION sie hat: x2 Coins, +1 Equip-Slot, Auto-Hatch, schnellere Hatch-Animation.
>
> **Nächster Schritt:** ein Look-Slice auf einem privaten Code. Ein Stand mit 3 Eiern, ein Common- und ein Legendary-Hatch, aufgenommen mit 60 fps und Sound, dazu ein Still auf Augenhöhe neben dem BGSI- und dem MONSTER-COLLECTION-Frame. Das siehst du als Erstes, bevor ich weiterbaue.
>
> Angebote: Pity-Zähler direkt am Stand („Pity 87/120“) · Taste für 3 Eier auf einmal.
>
> ---
> Gate-Log
> 1 Satz:    Ich habe deinen Satz nicht, deshalb die Annahme: „Hatch eigene Wesen, die besten boosten dich, fusionier sie zu seltenen.“
> 3 Markt:   MONSTER COLLECTION 29.690 Spieler/Tag, D1 63 / D7 50, 2,80 Sessions; Steal An Egg 140.245 Spieler/Tag, D1 46 / D7 32, 2,32 Sessions; bleibt nicht: PET SHOP TYCOON 17.962 Spieler/Tag, D1 15 / D7 6, 1,37 Sessions (Seltenheit am Objekt nicht sichtbar, keine Welt-Labels). Frames: 06_monster_collection, 11_steal_an_egg, ps99 07 + 09, bgsi 11 (so ja) / bgsi 10 (so nicht).
> 4 HUD:     keine neuen festen Elemente, 1 kurze Einblendung (Name ≤ 2 s); während des Hatches nur Ei + Ergebnis-Zeile; Pity als Welt-Text am Stand; die Mitte bleibt frei.
> 5 Tempo:   Reveal ≤ 1,0 / 1,5 / 1,5 s, Secret 2,5–3 s; erster Hatch ≤ 10 s nach dem Spawn (Startei gratis). Das sind Startwerte, gemessen wird mit der Stoppuhr im Slice.
> 8 Look:    Slice: Stand + 3 Eier neben bgsi 11 / MC 06, Low-Client, auf 10 und 30 m.
> Scope:     neu sichtbar: Ei-Stand, Eier, Odds-Tafel, Sockel-Ring [owner: „wie soll das ei aussehen und das öffnen“]; Schloss-Mesh [Genre: PS99 / MC]. Angebote: Pity-Zähler, 3er-Hatch.


---

## Fall 4: „box pvp premium, jeder kill, nicht überladen“ – 6 → 8

**Kontext:** OG BOX PVP steht: Karton-Box 7x7x2 Tiles, 16 Spieler FFA, 5 s Käfig beim Spawn, Sturm als Uhr (~2 min), Zufalls-Loadout Ch1+Ch2 für alle gleich, Rundensieger kriegt Legendary, 200 Siphon. HUD: OVERALL ELIMS/WINS unten links, THIS GAME WINS/ELIMS oben rechts. Feedback heute: Countdown nur Text ohne Sound, Käfig öffnet ohne Sound, Loadout als graue 14-px-Zeile, Kills ohne eigenen Sound.

**Deine Nachricht:** „mach dass sich die box pvp premium anfühlt, jeder kill und so, aber nich so überladen“

**Was an der Nachher-Antwort noch schwach war (jetzt im Skill behoben):**

- **Hat deine THIS-GAME-ELIMS-Zeile entfernt**, obwohl du die auf OG BOX PVP bewusst behalten hast. → *Fix:* Deine behaltenen HUD-Zeilen (Overall unten links, This Game oben rechts) sind geschützt – nie ungefragt entfernen.
- **UMG-Puls ohne Kostenangabe** (Verse-UI kann kein Skalieren). → *Fix:* Jede UMG/Verse-UI-Sache bekommt eine Kosten-Zeile.
- **Off-Topic-Angebot:** goldener Rand am Siegerkäfig = Deko, nicht gefragt. → *Fix:* Angebote nur zum Thema.
- „FIGHT“ mit Zoom-Intro: noch ein Extra-Element, klein.

### VORHER

> Alles klar. Premium heißt hier: Bewegung, Sound und Zahlen auf jeden Moment, aber kurz und am Objekt. Kein neues HUD, kein Bloom, kein Flash, kein Shake, keine Partikel. Dein Look und dein Licht bleiben, wie sie sind.
>
> Die vier Lücken aus deinem Test sind genau die Stellen, an denen es sich gerade billig anfühlt. Das würde ich bauen, Runde für Runde:
>
> **Spawn + Käfig (0-5 s)**
> - 0 s: kurzes Whoosh beim Spawn, der Käfigrand atmet leicht (Material, kostet nichts)
> - 1,0 / 1,3 / 1,6 s: **Loadout-Reveal** oben mittig. Die drei Waffennamen klappen nacheinander auf, in Raritätsfarbe, je ein Tick mit steigender Tonhöhe, und landen im gleichen Takt in der Quickbar. Nach ca. 1 s ist alles weg. Beim Rundensieger mit Legendary ein eigener, etwas größerer Sound.
> - 2 / 3 / 4 s: Countdown 3-2-1. Jede Zahl ploppt kurz auf (120 → 100 % in 150 ms), dazu ein Tick pro Sekunde, der höher wird.
> - 5 s: **Käfig auf.** 2× kurzes Rütteln, dann fallen die Gitter in 200 ms in den Boden. GO-Sting für alle und „FIGHT“ für 1 s oben mittig.
>
> **Jeder Kill**
> - Treffer und Schaden bleiben nativ, da kommt nichts drüber.
> - Eigener Kill-Sting nur für den Killer (300 ms), pro Kill in dieser Runde einen Halbton höher. Ab dem 3. Kill hört man also, dass du am Laufen bist, ohne dass ein Zähler aufploppt.
> - „+200“ ploppt kurz über der Lebensleiste (Siphon), und deine THIS-GAME-Zeile pulst einmal kurz in der Akzentfarbe (300 ms).
> - Bei 3 / 5 / 10 Kills einmal ein Streak-Ton plus eine Zeile für max. 1 s. Kein Dauerzähler.
>
> **Rundenende**
> - Final 2: ein Sting und eine kurze Zeile. Das Deckenlicht geht in der letzten Sturmphase langsam von warm nach rot.
> - Sieg: eigener Win-Sting, natives Slow-Mo, „#1 OF 16 · 4 ELIMS“. Alle anderen sehen ihre Platzierung („#5 OF 16“). Insgesamt ca. 5 s.
> - Raus: „#n OF 16“ plus „NEXT ROUND IN ~1:40“, dann Zuschauen.
> - Der Sieger hat nächste Runde einen goldenen Rand am Käfig. Damit sieht die ganze Lobby, wer den Legendary-Kit trägt.
>
> **Was rausfliegt:** die graue 14-px-Loadout-Zeile. Sie wiederholt die Quickbar, ist unter der Mindestgröße und wäre dein drittes Dauerelement, bei der Box ist 2 das Budget. Der Reveal beim Spawn ersetzt sie. Danach bleiben genau deine zwei Zeilen (OVERALL unten links, THIS GAME oben rechts) plus nativ. Falls du die Zeile doch behalten willst, sag kurz Bescheid.
>
> **Damit es nicht überladen wird:**
> - max. 2 Sounds gleichzeitig, alle ≤ 0,5 s (außer den Stings) und klar von den Schüssen unterscheidbar
> - immer nur eine Einblendung gleichzeitig, die Bildmitte bleibt komplett frei
> - Sounds nur über Audio Player (Kill-Sting nur für den Instigator), Effekte vorplatziert, nichts zur Laufzeit gespawnt
>
> **Fertig heißt bei mir:** eine Runde mit 60-fps-Capture mit Ton. Darauf müssen der Countdown ticken, der Käfig mit Sound aufgehen, das Loadout aufklappen, der Kill-Sting kommen und die Platzierung für alle stehen. Außerdem keine Lücke über 3 s ohne Reaktion und kein Hänger bei Kills oder beim Rundenwechsel auf Low.
>
> Die Sounds nehme ich erst mal aus der Creative-Audio-Library. Wenn du eigene WAVs für Kill-Sting und Win-Sting hast, bau ich die ein.
>
> Mach UEFN mit OG BOX PVP auf, dann leg ich los. Danach testest du einmal alles zusammen.


### NACHHER

> Alles klar. Ich mach das Premium über Ton, kurze Bewegung und Zahlen auf den Sachen, die schon da sind. Kein neues Licht, keine Deko, keine Ränder, kein neues HUD-Element. Treffer, Damage-Zahlen und Killfeed bleiben komplett Fortnite. Damit's nicht überladen wird, gilt: immer nur ein Text gleichzeitig, und höchstens 2 Sounds überlappen.
>
> **Pro Moment (Zeiten ab Spawn):**
> - **0 s Spawn:** kurzer Whoosh, leises Käfig-Summen (Audio Player, nur am Käfig hörbar)
> - **1,0 / 1,3 / 1,6 s Loadout:** die Waffen ploppen einzeln in die Quickbar, jede mit einem eigenen Rarity-Sound (Tick, steigend; Legendary kriegt einen eigenen Sting). Die graue 14-px-Zeile fliegt raus, weil die Quickbar die Waffen schon zeigt. (3 Item Granter, 0,3 s versetzt)
> - **2 / 3 / 4 s Countdown:** 3-2-1 oben mittig, jede Ziffer ploppt in 150 ms von 120 auf 100 %. Pro Sekunde ein Tick (100 ms), der jedes Mal höher wird (Playback Speed 1,0 / 1,12 / 1,26).
> - **5 s Käfig auf:** GO-Sting an alle (0,5 s), Barriere ist in 200 ms weg, „FIGHT“ 1 s oben mittig mit Zoom-Intro. Sound und Barriere hängen am selben Timer-Event und nicht an Verse, sonst kommt der Ton einen Ping zu spät.
> - **Kill:** Fortnites Alert und Feed bleiben. Dazu bekommt nur der Killer einen eigenen Sting (300 ms), pro Kill in der Runde einen Halbton höher (5 Audio Player, 1,0 / 1,12 / 1,26 / 1,50 / 1,68). „+200“ ploppt 0,8 s über der Lebensleiste, und deine OVERALL-ELIMS-Zahl pulst 300 ms (115 auf 100 %).
> - **Streak 3 / 5 / 10:** ein Streak-Sound plus Accolade, aber kein Zähler
> - **Sturmphase:** steigender Cue. **Final 2:** nur ein Sting, kein Text
> - **Rundenende (~5 s):** Der Sieger kriegt einen Win-Sting (1,5 s), native Slow-Mo und „#1 of 16 · 4 ELIMS“ für 2 s. Alle anderen sehen „#n of 16“, wer früher raus ist „#9 of 16 · NEXT ROUND IN ~1:40“ in einer Zeile und geht dann ins Spectate. Der Loss-Sound ist weich. Das Legendary des Siegers ploppt in der nächsten Runde mit Sting in die Quickbar.
>
> **Was raus fliegt:** die Loadout-Zeile und THIS GAME ELIMS oben rechts. Die Zahl doppelt Fortnites Elims unter der Minimap, und Doppel-Texte wolltest du am 29.11. weg haben. THIS GAME WINS bleibt. Damit bleibt das HUD bei 2 von 2 Elementen, die Mitte bleibt frei.
>
> **Was Fortnite nicht kann:** kein Hit-Stop, keine Controller-Vibration, und Verse reagiert immer einen Ping zu spät. Deshalb läuft alles über Device-Events. Eine Tonhöhe pro Abspielen geht nicht per Verse, also ein Audio Player pro Stufe. Den Zahlen-Puls macht ein UMG-Widget, weil Verse-UI nicht skalieren kann. Die Slow-Mo ist fragil: Wenn sie im Test zickt, bleibt's beim Sting.
>
> **Ehrlich:** Gefühl allein hält keine Spieler. Solo-FFA-Box liegt im Median bei D1 19 % / D7 6 %. hive BOX PVP hält mit 1 HUD-Pill und Legendary-Carry D1 30 / D7 16 bei 571.693 Spielern/Tag. Seine SQUAD-Version hat 41 / 30.
>
> **Check nach dem Bau:** eine Runde mit 60 fps und Ton aufnehmen, Musik aus. Darauf zähle ich: Countdown tickt, Käfig klingt, Loadout-Reveal, Kill-Sting steigt, Platzierung für alle, keine 3 s ohne Reaktion, kein Flash und kein Bloom. Sobald der Editor offen ist, bau ich's ein und schick dir die Aufnahme.
>
> Angebote: Gold-Rand am Käfig des Vorrundensiegers · SQUAD-Version als eigener Code
>
> ```
> Gate-Log
> 1 Satz:    Es ist Box PvP (16 FFA), aber jede Runde ein Zufalls-Loadout Ch1/Ch2 für alle.
> 3 Markt:   BOX PVP (hive) 571.693/Tag, D1 30 / D7 16, 1,54 Sessions; Piece Control 2v2 722.596/Tag, D1 33 / D7 19, 2,38; ENDLESS BOX PVP 21.068/Tag, D1 23 / D7 4 (Kopie ohne Marke) [Frames: 04_boxpvp_fight_hud, 05_boxpvp_cage_countdown]; Titelwort „og“ Median D1 16 % (box/pvp 21 %)
> 4 HUD:     eigene Elemente 2 von 2 (+0 / -2: Loadout-Zeile, THIS GAME ELIMS); Transients einzeln; Mitte frei
> 5 Tempo:   Käfig 5 s ok, Runde ~2 min ok; Feedback alle ≤ 5 s am Leben (bisher nur native Treffer); Rundenpause messen, Ziel ≤ 15 s
> Scope:     neu sichtbar: Loadout-Reveal, 3-2-1-Pop, FIGHT, +200, Platzierungszeile [Gefühls-Pass auf Bestehendem / dein „jeder Kill“]; Angebote: Gold-Rand Siegerkäfig, Squad-Code
> ```
