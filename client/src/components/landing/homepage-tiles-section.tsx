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
    <section className="py-8 sm:py-16 bg-[#f7f9fb] border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <h2 className="mb-6 sm:mb-10 text-center font-['Cinzel'] text-xl sm:text-4xl font-bold tracking-tight text-[#092b5c]">
          SHOP FOR FOOTWEAR
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {activeTiles.map((tile) => (
            <a
              key={tile.id}
              href={tile.linkUrl}
              target={tile.openInNewTab ? "_blank" : "_self"}
              rel={tile.openInNewTab ? "noopener noreferrer" : undefined}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl aspect-[4/5] sm:aspect-[3/4] flex items-center justify-center shadow-sm hover:shadow-xl transition-shadow"
            >
              <div className="absolute inset-0 z-0">
                <img
                  src={tile.imageUrl}
                  alt={tile.altText}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-opacity duration-300" />
              </div>
              
              <div
                className="relative z-10 transform px-4 py-2 sm:px-10 sm:py-4 text-center text-xs sm:text-lg font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] shadow-md transition-all duration-300 rounded-sm sm:rounded-none"
                style={{
                  backgroundColor: tile.textColorHover || '#dc2626',
                  color: tile.textColorDefault || '#FFFFFF',
                }}
              >
                {tile.labelText}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
