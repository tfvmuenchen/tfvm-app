# TFVM site structure

Source: October CMS theme `cms/themes/tfvm`.

- **Main nav:** `cms/themes/tfvm/partials/nav-items.htm` (Twig) and `cms/plugins/tfvm/api/classes/NavigationMenu.php` (JSON). Edit both; see [`docs/navigation.md`](navigation.md).
- **Footer:** `cms/themes/tfvm/partials/footer.htm`
- **Pages:** `cms/themes/tfvm/pages/`

Dropdown parents **Mannschaften**, **Turniere und Trainings**, **Medien**, and **Verein** have no landing page (`href="#"`). `/medien` redirects to `/medien/youtube`. **Kickerstudio** is an external link. **Login** goes to the October backend at `/adm`.

## Main navigation

What visitors click in the header (plus footer and news children).

```mermaid
flowchart TD
  ROOT["TFVM — Tischfussballvereinigung München"]

  ROOT --> HOME["Startseite<br/>/"]
  ROOT --> NEWS["News<br/>/news"]
  ROOT --> TEAMS["Mannschaften"]
  ROOT --> TUT["Turniere und Trainings"]
  ROOT --> VENUES["Spielstätten<br/>/orte/spielstaetten"]
  ROOT --> MEDIA["Medien"]
  ROOT --> CLUB["Verein"]
  ROOT --> KICKER["Kickerstudio ↗"]
  ROOT --> LOGIN["Login / Backend<br/>/adm"]

  NEWS --> POST["News-Artikel<br/>/story/:slug"]
  NEWS --> CAT["News-Kategorie<br/>/kategorie/:slug"]

  TEAMS --> JOIN["Lust, Liga zu spielen?<br/>/saison/aktuell/mitmachen"]
  TEAMS --> T1["TFVM 1<br/>/saison/aktuell/team1"]
  TEAMS --> T2["TFVM 2<br/>/saison/aktuell/team2"]
  TEAMS --> T3["TFVM 3<br/>/saison/aktuell/team3"]
  TEAMS --> T4["TFVM 4<br/>/saison/aktuell/team4"]
  TEAMS --> T5["TFVM 5<br/>/saison/aktuell/team5"]

  TUT --> DYP["Doppelturnierserie DYP<br/>/turniere-und-trainings/doppelturnierserie"]
  TUT --> KJT["Kinder- und Jugendtraining<br/>/turniere-und-trainings/jugendtraining"]

  MEDIA --> IG["Instagram<br/>/medien/instagram"]
  MEDIA --> YT["YouTube<br/>/medien/youtube"]

  CLUB --> MEMBER["Mitglied werden<br/>/tfvm/mitglied-werden"]
  CLUB --> HIST["Geschichte<br/>/tfvm/geschichte"]
  CLUB --> PRESS["Presse<br/>/tfvm/presse"]
  CLUB --> LEGAL["Vereinsrechtliches<br/>/tfvm/vereinsrechtliches"]

  LEGAL --> SATZUNG["Satzung PDF"]
  LEGAL --> STRAF["Strafordnung PDF"]
  LEGAL --> BEITRAG["Beitragsordnung PDF"]
  LEGAL --> LEIST["Vereinsleistungen PDF"]
  LEGAL --> AUSWEIS["Mitgliedsausweis PDF"]

  ROOT -.-> FOOT["Footer"]
  FOOT --> IMP["Impressum<br/>/rechtliches/impressum"]
  FOOT --> DS["Datenschutz<br/>/rechtliches/datenschutz"]
  FOOT --> KONTAKT["Kontakt mail"]
  FOOT --> FOERD["Förderer<br/>/foerderer"]

  classDef dropdown fill:#e8eef5,stroke:#4a6fa5,color:#1a1a1a
  classDef page fill:#f7f7f5,stroke:#888,color:#1a1a1a
  classDef ext fill:#fff4e0,stroke:#c48a00,color:#1a1a1a
  classDef foot fill:#eef6ee,stroke:#4a8a4a,color:#1a1a1a
  class TEAMS,TUT,MEDIA,CLUB dropdown
  class HOME,NEWS,VENUES,POST,CAT,JOIN,T1,T2,T3,T4,T5,DYP,KJT,IG,YT,MEMBER,HIST,PRESS,LEGAL page
  class KICKER,LOGIN ext
  class FOOT,IMP,DS,KONTAKT,FOERD foot
```

## CMS page tree

All theme pages under `cms/themes/tfvm/pages/`. Red nodes exist as pages but are **not in the main nav**.

```mermaid
flowchart LR
  CMS["cms/themes/tfvm/pages"]

  CMS --> P_INDEX["index.htm<br/>/"]
  CMS --> P_NEWS["news/"]
  CMS --> P_TEAM["team/"]
  CMS --> P_TUT["turniere-trainings/"]
  CMS --> P_ORTE["orte/"]
  CMS --> P_MEDIA["media/"]
  CMS --> P_TFVM["tfvm/"]
  CMS --> P_ORGA["orga/"]
  CMS --> P_CAL["calendar/"]
  CMS --> P_DADM["dadm/"]
  CMS --> P_RECHT["rechtliches/"]
  CMS --> P_OTHER["weitere"]

  P_NEWS --> N1["news.htm<br/>/news"]
  P_NEWS --> N2["post.htm<br/>/story/:slug"]
  P_NEWS --> N3["category.htm<br/>/kategorie/:slug"]

  P_TEAM --> TM["mitmachen.htm"]
  P_TEAM --> T1["team1.htm … team5.htm"]

  P_TUT --> DYP["dyp.htm<br/>/tut/dyp"]
  P_TUT --> KJT["kjt.htm<br/>/tut/kjt"]

  P_ORTE --> SS["spielstaetten.htm"]

  P_MEDIA --> MED["medien.htm<br/>/medien/youtube"]
  P_MEDIA --> IG["instagram.htm<br/>/medien/instagram"]
  P_MEDIA --> LIVE["livestream.htm<br/>/livestream"]

  P_TFVM --> MW["mitgliedwerden.htm"]
  P_TFVM --> GE["geschichte.htm"]
  P_TFVM --> PR["presse.htm"]
  P_TFVM --> VR["vereinsrechtliches.htm"]
  P_TFVM --> FO["foerderer.htm"]
  P_TFVM --> NL["newsletter.htm"]
  P_TFVM --> NA["newsletterabmeldung.htm"]

  P_ORGA --> OS["vsatzung.htm<br/>/orga/satzung"]
  P_ORGA --> OB["vbeitragsordnung.htm"]
  P_ORGA --> OST["vstrafordnung.htm"]
  P_ORGA --> OA["vausweis.htm"]
  P_ORGA --> OL["vleistungen.htm<br/>/vereinsleistungen"]

  P_CAL --> KAL["kalender.htm<br/>/kalender → Redirect Kickerstudio"]
  P_CAL --> KALD["kalender-details.htm"]

  P_DADM --> VER["mitglieder-verifizierung.htm<br/>/members-verify"]
  P_DADM --> MACP["ma-create.htm<br/>/dadm/macp"]

  P_RECHT --> IMP["impressum.htm"]
  P_RECHT --> DS["datenschutz.htm"]

  P_OTHER --> SP["sponsoren.htm<br/>/sponsoren"]
  P_OTHER --> WM["wartungs-modus.htm"]

  classDef hidden fill:#fdeaea,stroke:#b44,color:#1a1a1a
  class LIVE,NL,NA,OS,OB,OST,OA,OL,KAL,KALD,VER,MACP,SP,WM hidden
```

## Pages not in the main nav

| Page | URL | How it is reached |
|---|---|---|
| Kalender | `/kalender` | Redirects to Kickerstudio; linked from News sidebar and DYP |
| Event details | `/kalender/details/:event_slug/:event_id/` | Calendar plugin |
| Livestream | `/livestream` | Direct URL only |
| Newsletter | `/tfvm/newsletter` | Direct URL only |
| Newsletter Abmeldung | `/tfvm/newsletter/abmeldung` | Linked from newsletter page |
| Sponsoren | `/sponsoren` | Direct URL only |
| Mitglieder Verifikation | `/members-verify` | Twig site only, where the header still links to it; removed from the React app |
| Mitglieder Cockpit | `/dadm/macp` | Direct URL only |
| Satzung | `/orga/satzung` | Page exists; Vereinsrechtliches links to PDF instead |
| Beitragsordnung | `/orga/beitragsordnung` | Same |
| Strafordnung | `/orga/strafordnung` | Same |
| Mitgliedsausweis | `/orga/mitgliedsausweis` | Same |
| Vereinsleistungen | `/vereinsleistungen` | Same |
| Wartungs-Modus | `/wartungs-modus` | Utility page |
| Förderer | `/foerderer` | Footer |
| Impressum | `/rechtliches/impressum` | Footer |
| Datenschutz | `/rechtliches/datenschutz` | Footer |
