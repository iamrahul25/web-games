/*
 * The puzzles, in order. Stars are saved by position, so add new pictures at the end (see scripts/jigsaw-photo.py).
 * Every photo is CC0 (free to use, no credit required). `by` and `src` record who took it and where it came from.
 */
(function (root) {
  const PICTURES = [
    { id: 'butterfly', name: 'Butterfly Lunch', by: 'Jeevan Jose', src: 'https://commons.wikimedia.org/wiki/File:Common_Jezebel_Delias_eucharis_by_kadavoor_3.jpg' },
    { id: 'peppers', name: 'Market Peppers', by: 'Jebulon', src: 'https://commons.wikimedia.org/wiki/File:Orange_bell-peppers_Rouffignac.jpg' },
    { id: 'capybara', name: 'Capybara Nap', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Hydrochoerus_hydrochaeris_in_Petr%C3%B3polis,_Rio_de_Janeiro,_Brazil_09.jpg' },
    { id: 'flamingo', name: 'Flamingo', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Phoenicopterus_ruber_in_S%C3%A3o_Paulo_Zoo.jpg' },
    { id: 'toucan', name: 'Toucan', by: 'Bernard Gagnon', src: 'https://commons.wikimedia.org/wiki/File:Keel-billed_toucan_in_Costa_Rica_01.jpg' },
    { id: 'chapel', name: 'Harbour Chapel', by: 'Jebulon', src: 'https://commons.wikimedia.org/wiki/File:Harbour_chapel_Nea_Artaki_Euboea_Greece.jpg' },
    { id: 'cat', name: 'On the Lookout', by: 'W.carter', src: 'https://commons.wikimedia.org/wiki/File:Young_tabby_cat_keeping_watch.jpg' },
    { id: 'peacock', name: 'Peacock Blue', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Pavo_Real_Venezolano.jpg' },
    { id: 'autumn', name: 'Red Roof in Autumn', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Autumnal_Retreat_in_Old_Quebec-_A_Canvas_of_Fading_Reds_and_Vibrant_Oranges.jpg' },
    { id: 'labrador', name: 'Good Dog', by: 'Dktue', src: 'https://commons.wikimedia.org/wiki/File:Portrait_of_a_labrador_retriever.jpg' },
    { id: 'boat', name: 'Blue Fishing Boat', by: 'Jebulon', src: 'https://commons.wikimedia.org/wiki/File:Blue_fishing_boat_harbour_Eretria_Euboea_Greece.jpg' },
    { id: 'sunset', name: 'Island Sunset', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Backlit_Margarita_Island_Sunset_in_Las_Guevaras,_Venezuela_CaptureNX2.jpg' },
    { id: 'lake', name: 'Turquoise Lake', by: 'Jebulon', src: 'https://commons.wikimedia.org/wiki/File:Landscape_and_banks,_Embalse_de_los_Bermejales,_Andalusia,_Spain.jpg' },
    { id: 'castle', name: 'Fairytale Castle', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Neuschwanstein_Castle_2024.jpg' },
    { id: 'clock', name: 'Flower Clock', by: 'Benoît Prieur', src: 'https://commons.wikimedia.org/wiki/File:Stadtpark_flower_clock_(Vienna)_August_2019.jpg' },
    { id: 'quebec', name: 'Old City at Night', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Chateau_Frontenac_illuminated_at_night_in_Quebec_City.jpg' },
    { id: 'garden', name: 'Japanese Garden', by: 'Daderot', src: 'https://commons.wikimedia.org/wiki/File:Heavenly_Falls_-_Portland_Japanese_Garden_-_Portland,_Oregon_-_DSC08320.jpg' },
    { id: 'library', name: 'The Old Library', by: 'Michael D Beckwith', src: 'https://commons.wikimedia.org/wiki/File:Abbotsford_House_Study_Room.jpg' },
    { id: 'meadow', name: 'Wildflowers', by: 'Jebulon', src: 'https://commons.wikimedia.org/wiki/File:Various_flowers_in_Generalife_gardens,_Granada,_Spain.jpg' },
    { id: 'coleus', name: 'Painted Leaves', by: 'Wilfredo Rodríguez', src: 'https://commons.wikimedia.org/wiki/File:Coleus_scutellarioides_(cultivars)_-_Jardin_universitaire_Roger-Van_den_Hende,_Quebec_36.jpg' },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = PICTURES;
  else root.JIGSAW_PICTURES = PICTURES;
})(this);
