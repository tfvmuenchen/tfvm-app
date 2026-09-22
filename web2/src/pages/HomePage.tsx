import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <section>
      <h1>Tischfussballvereinigung München</h1>
      <p>
        Dies ist die clientseitige React-Vorschau. Die öffentliche Website läuft
        weiter über das October-Theme, bis der Umstieg erfolgt.
      </p>
      <p>
        <Link to="/news">Aktuelle News anzeigen</Link>
      </p>
    </section>
  )
}
