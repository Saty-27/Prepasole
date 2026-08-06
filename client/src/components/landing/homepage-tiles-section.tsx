import { useQuery } from "@tanstack/react-query";
import { type HomepageTile } from "@shared/prepasole";

export default function HomepageTilesSection() {
  const { data: tiles = [] } = useQuery<HomepageTile[]>({
    queryKey: ["/api/homepageTiles"],
    queryFn: async () => {
      const res = await fetch("/api/homepageTiles");
      if (!res.ok) throw new Error("Failed to fetch tiles");
      return res.json();
    },
  });

  const activeTiles = tiles.filter((t) => t.isEnabled).sort((a, b) => (a.position || 0) - (b.position || 0));

  if (activeTiles.length === 0) return null;

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeTiles.map((tile) => (
            <a
              key={tile.id}
              href={tile.linkUrl}
              target={tile.openInNewTab ? "_blank" : "_self"}
              rel={tile.openInNewTab ? "noopener noreferrer" : undefined}
              className="group relative overflow-hidden rounded-xl aspect-[4/5] sm:aspect-square flex items-end justify-center pb-8 shadow-sm hover:shadow-xl transition-shadow"
            >
              <div className="absolute inset-0 z-0">
                <img
                  src={tile.imageUrl}
                  alt={tile.altText}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-300" />
              </div>
              
              <h3 
                className="relative z-10 text-2xl font-bold transition-colors duration-300 transform translate-y-4 group-hover:translate-y-0"
                style={{ 
                  color: tile.textColorDefault || '#FFFFFF',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = tile.textColorHover || '#0D3E83';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = tile.textColorDefault || '#FFFFFF';
                }}
              >
                {tile.labelText}
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
