
import "./PageFilmSekeleton";

export default function PageFilmSkeleton() {
  return (
    <section className="section-page-film-skeleton">
      <div className="film-play-skeleton">

        {/* Judul */}
        <div className="skeleton-title"></div>

        {/* Status */}
        <div className="skeleton-status"></div>

        {/* Video */}
        <div className="skeleton-video"></div>

        {/* Rating */}
        <div className="skeleton-rating">
          <div className="skeleton-stars"></div>
          <div className="skeleton-rating-number"></div>
        </div>

        {/* Durasi */}
        <div className="skeleton-duration"></div>

        {/* Detail */}
        <div className="skeleton-detail">

          {/* Deskripsi */}
          <div className="skeleton-description">
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>

          {/* Genre */}
          <div className="skeleton-genres">
            <div></div>
            <div></div>
            <div></div>
          </div>

          {/* Umur */}
          <div className="skeleton-age"></div>

          {/* Production */}
          <div className="skeleton-production"></div>

        </div>
      </div>

      {/* Rekomendasi */}
      <div className="section-film-skeleton">
        <div className="skeleton-rekomendasi-title"></div>

        <div className="card-film-skeleton">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              className="box-film-skeleton"
              key={index}
            >
              <div className="skeleton-poster"></div>
              <div className="skeleton-movie-title"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

