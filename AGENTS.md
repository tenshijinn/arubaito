# Architecture
- The homepage is the user's standalone HTML design in `public/homepage`, embedded by `src/pages/Index.tsx` to isolate its original CSS and canvas implementation from global styles. The parent owns app navigation and Lovable Cloud calls through an origin-and-source-validated message bridge; preserve the original document's visual design.
