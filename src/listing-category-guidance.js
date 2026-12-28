// English versions of the category-specific prompt structures and editing tips
// used on the Chinese listing pages. Source prompts and titles are separate.
export const englishListingGuidance = {
  portrait: [
    'Identity and age → expression and pose → camera distance → key light → skin and hair detail',
    'Use a clear reference if the face needs to match a real person. Treat any likeness percentage in a source prompt as a creative request.',
  ],
  fashion: [
    'Clothing silhouette and fabric → pose → set → editorial lighting and color palette',
    'Start with one outfit, one pose and one key light. When adapting a look, check that the accessories, palette and setting suit the new outfit.',
  ],
  cinematic: [
    'Moment in the scene → character action → key and fill light → lens and shutter effect → grade and mood',
    'If you add grain, bloom or motion blur, keep a clear point of focus on the subject.',
  ],
  product: [
    'Product shape → camera angle → surface and background → material reflections → brand and label details to preserve',
    'Use a reference photo for an existing product. Specify what must stay the same, including its shape, opening, logo and label. Check the rendered text against the original.',
  ],
  brand: [
    'Brand cues → central visual metaphor → product proportions → visual hierarchy → copy and negative space',
    'Adapt the name, logo reference, colors and copy together. Verify the rights to any marks you use in a campaign.',
  ],
  food: [
    'Featured dish → ingredient textures and cut surfaces → heat and liquids → palette → tabletop and composition',
    'Use floating ingredients to show the layers. For a menu or recipe, supply your own accurate ingredients, quantities and steps.',
  ],
  poster: [
    'Main headline → primary subject → secondary information → grid and margins → type and color',
    'Supply short, final copy and specify where it belongs. Check spelling and reading order once the layout is set.',
  ],
  typography: [
    'Exact text → letterforms → material → arrangement → background and lighting',
    'Start with a short word and keep each letter legible before adding glass, metal, fabric or other textures.',
  ],
  infographic: [
    'Verified information → primary view → groups → connectors and labels → color coding',
    'Supply measurements, map locations, nutrition figures or scientific annotations from reliable sources. Check them again in the output.',
  ],
  architecture: [
    'Space type → floor-plan relationships → viewing angle → building and furniture materials → daylight',
    'Use a floor plan or site photo to anchor the layout. Treat the result as a concept rendering and verify dimensions separately.',
  ],
  miniature: [
    'Recognizable landmarks → 45-degree view → miniature scale → visible base → small figures and shadows',
    'Choose a few recognizable elements. Specify the base, depth of field and relative object sizes to establish scale.',
  ],
  toy: [
    'Identity cues → toy proportions → plastic or plush materials → accessories → display setting',
    'Pick two or three cues such as hairstyle, clothing or expression. Use an image reference when adapting a real person.',
  ],
  character: [
    'Character role → silhouette and proportions → expression and pose → costume → consistent style',
    'For a recurring character, establish front and side views first. Reuse the same character description when you change the pose.',
  ],
  icon: [
    'Shared theme → list of items → matched viewpoint and material → grid → clear space',
    'Specify how many icons go in each row, whether text appears, and whether the generator should export a transparent background.',
  ],
  material: [
    'Familiar form → primary material → surface detail → reflection or light transmission → simple background',
    'Describe how light behaves on the surface, such as scattering through frosted glass or reflecting off polished metal.',
  ],
  art: [
    'Subject → illustration medium → brushwork and outlines → palette constraints → composition',
    'Describe visible traits such as uneven ink lines, flat color blocks, crayon texture or soft watercolor edges.',
  ],
  pixel: [
    'Pixel or voxel scale → limited palette → camera view → subject and environment → game interface',
    'Specify the grid, palette size and view. Ask for crisp pixel edges when the image should read as pixel art.',
  ],
  nature: [
    'Species or landscape → pose and scale → habitat → light and weather → fine texture',
    'Name the identifying features and pose. For a macro image, specify which surface or detail should be in focus.',
  ],
  surreal: [
    'Familiar subject → one unexpected change → coherent scale → consistent light → restrained background',
    'Choose one impossible event, such as a figure stepping out of a frame. Keep the other physical details consistent.',
  ],
  storyboard: [
    'Fixed character and costume → panel count → action per shot → camera changes → consistent light and color',
    'Establish a reference for the character or product. For a nine-panel sheet, specify nine panels in a single image and define their order.',
  ],
  social: [
    'Person or theme → occasion → expression and props → short copy → mobile-friendly composition',
    'Supply the final greeting and date. For a grid or group image, specify how many subjects appear and in what order.',
  ],
  editing: [
    'Source image → elements to preserve → requested changes → editable area → output format',
    'Say which region to change and which details must stay fixed. After each pass, check identity, text and edges.',
  ],
};
