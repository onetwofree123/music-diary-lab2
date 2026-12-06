interface YandexEmbedProps {
  src: string
}

function YandexEmbed({ src }: YandexEmbedProps) {
  return (
    <section className="content-block yandex-player" aria-label="Плеер Яндекс Музыки">
      <h2>Плеер</h2>
      <iframe
        title="Плеер Яндекс Музыки"
        src={src}
        width="100%"
        height="244"
        loading="lazy"
        allow="clipboard-write"
        style={{ border: 0 }}
      />
    </section>
  )
}

export default YandexEmbed