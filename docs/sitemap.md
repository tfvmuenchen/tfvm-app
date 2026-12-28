# TFVM site structure

The same page can have two URLs:

- **Public URL:** what visitors use on the Next.js site.
- **CMS URL:** the `url` in the theme page. The Twig site and the pages API use it.

They differ only for the pages mapped in `web/lib/paths.ts` and for articles
(`/news/:slug` in Next, `/story/:slug` in Twig). See [`redirects.md`](redirects.md).

- **Main nav:** `cms/plugins/tfvm/api/classes/NavigationMenu.php` (React) and `cms/themes/tfvm/partials/nav-items.htm` (Twig); see [`navigation.md`](navigation.md).
- **Footer:** `web/components/layout/footer/Footer.tsx` (React) and `cms/themes/tfvm/partials/footer.htm` (Twig)
- **Pages:** `cms/themes/tfvm/pages/`, plus the routes for home, news and Instagram in `web/app/`

Dropdown parents **Mannschaften**, **Turniere und Trainings**, **Medien**, and **Verein** have no landing page. **Kickerstudio** is an external link. **Login** goes to the October backend at `/adm`.

## Public site

Public URLs of the Next.js site: header, footer and articles.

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

  NEWS --> POST["News-Artikel<br/>/news/:slug"]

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
  class HOME,NEWS,VENUES,POST,JOIN,T1,T2,T3,T4,T5,DYP,KJT,IG,YT,MEMBER,HIST,PRESS,LEGAL page
  class KICKER,LOGIN ext
  class FOOT,IMP,DS,KONTAKT,FOERD foot
```

## CMS page tree

All theme pages under `cms/themes/tfvm/pages/`, with their **CMS URLs**. Red nodes are not in the main nav of the React app.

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

"Next" is what the public site answers. It was read from the source on 2026-12-28
(`PagesController::EXPOSED`, `web/app/`, `web/redirects.ts`), not requested page by page.

| Page | CMS URL | Next | How it is reached |
|---|---|---|---|
| News-Kategorie | `/kategorie/:slug` | 404 | Twig news pages |
| Kalender | `/kalender` | Redirect to Kickerstudio | Twig news sidebar and DYP page |
| Event details | `/kalender/details/:event_slug/:event_id/` | 404 | Calendar plugin |
| Livestream | `/livestream` | 404 | Direct URL only |
| Newsletter | `/tfvm/newsletter` | 404 | Direct URL only |
| Newsletter Abmeldung | `/tfvm/newsletter/abmeldung` | 404 | Newsletter page |
| Sponsoren | `/sponsoren` | 404 | Direct URL only |
| Mitglieder Verifikation | `/members-verify` | 404, removed on purpose | Twig header |
| Mitglieder Cockpit | `/dadm/macp` | 404 | Hidden page, backend users only |
| Wartungs-Modus | `/wartungs-modus` | 404 | Utility page |
| Satzung | `/orga/satzung` | Served | Direct URL; Vereinsrechtliches links to the PDF instead |
| Beitragsordnung | `/orga/beitragsordnung` | Served | Same |
| Strafordnung | `/orga/strafordnung` | Served | Same |
| Mitgliedsausweis | `/orga/mitgliedsausweis` | Served | Same |
| Vereinsleistungen | `/vereinsleistungen` | Served | Same |
| Förderer | `/foerderer` | Served | Footer |
| Impressum | `/rechtliches/impressum` | Served | Footer |
| Datenschutz | `/rechtliches/datenschutz` | Served | Footer |

Twig also uses `/news/2` for the second news page. Next uses `/news?page=2` and treats
`/news/2` as an article address.

Whether the public pages that answer 404 are meant to disappear is unresolved; see
[`go-live.md`](go-live.md#questions-for-the-project-owner).
