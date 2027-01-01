-- The four starting templates had a name but no text. Choosing one now fills the new wird.
-- A template renamed or already written by the team is left as it is.
with texts as (
  select key as id, value as body from jsonb_each($texts${
  "salat": {
    "ar": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    "latin": "Allahoumma salli ‘alâ Mouhammad wa ‘alâ âli Mouhammad",
    "fr": "Ô Allah, prie sur Mouhammad et sur la famille de Mouhammad.",
    "en": "O Allah, send prayers upon Muhammad and the family of Muhammad."
  },
  "fatiha": {
    "ar": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ\nالرَّحْمَٰنِ الرَّحِيمِ\nمَالِكِ يَوْمِ الدِّينِ\nإِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ\nاهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ\nصِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    "latin": "Bismillâhi r-Rahmâni r-Rahîm. Al-hamdou lillâhi Rabbi l-‘âlamîn. Ar-Rahmâni r-Rahîm. Mâliki yawmi d-dîn. Iyyâka na‘boudou wa iyyâka nasta‘în. Ihdina s-sirâta l-moustaqîm. Sirâta lladhîna an‘amta ‘alayhim, ghayri l-maghdoûbi ‘alayhim wa la d-dâllîn.",
    "fr": "Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux. Louange à Allah, Seigneur de l’univers. Le Tout Miséricordieux, le Très Miséricordieux, Maître du Jour de la rétribution. C’est Toi [Seul] que nous adorons, et c’est Toi [Seul] dont nous implorons secours. Guide-nous dans le droit chemin, le chemin de ceux que Tu as comblés de faveurs, non pas de ceux qui ont encouru Ta colère, ni des égarés.",
    "en": "In the name of Allah, the Entirely Merciful, the Especially Merciful. [All] praise is [due] to Allah, Lord of the worlds - The Entirely Merciful, the Especially Merciful, Sovereign of the Day of Recompense. It is You we worship and You we ask for help. Guide us to the straight path - The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray."
  },
  "istighfar": {
    "ar": "أَسْتَغْفِرُ اللَّهَ",
    "latin": "Astaghfiroullah",
    "fr": "Je demande pardon à Allah.",
    "en": "I ask Allah for forgiveness."
  },
  "tahlil": {
    "ar": "لَا إِلَهَ إِلَّا اللَّهُ",
    "latin": "Lâ ilâha illallâh",
    "fr": "Il n’y a de dieu qu’Allah.",
    "en": "There is no god but Allah."
  }
}$texts$::jsonb)
), names(id, title) as (
  values ('salat', 'Salat ala Nabi'), ('fatiha', 'Al Fatiha'), ('istighfar', 'Istighfar'), ('tahlil', 'Tahlil')
)
update public.app_settings s
set value = (
  select jsonb_agg(
    case when x.body is not null and n.title = t.item->>'title' and not exists (
      select 1 from jsonb_each_text(case when jsonb_typeof(t.item->'text') = 'object'
        then t.item->'text' else '{}'::jsonb end) e where btrim(e.value) <> ''
    ) then t.item || jsonb_build_object('text', x.body) else t.item end
    order by t.position)
  from jsonb_array_elements(s.value) with ordinality t(item, position)
  left join texts x on x.id = t.item->>'id'
  left join names n on n.id = x.id
)
where s.key = 'templates' and jsonb_typeof(s.value) = 'array' and jsonb_array_length(s.value) > 0;

-- Salatoul Fatihi joins the list after the first template, when there is room and the team has
-- not added it already.
update public.app_settings s
set value = jsonb_insert(s.value, '{0}', $item${
  "id": "fatihi",
  "title": "Salatoul Fatihi",
  "target": 1000,
  "icon": "prayer",
  "text": {
    "ar": "اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ الْفَاتِحِ لِمَا أُغْلِقَ، وَالْخَاتِمِ لِمَا سَبَقَ، نَاصِرِ الْحَقِّ بِالْحَقِّ، وَالْهَادِي إِلَى صِرَاطِكَ الْمُسْتَقِيمِ، وَعَلَى آلِهِ حَقَّ قَدْرِهِ وَمِقْدَارِهِ الْعَظِيمِ",
    "latin": "Allahoumma salli ‘alâ sayyidinâ Mouhammadini l-fâtihi limâ oughliqa, wa l-khâtimi limâ sabaqa, nâsiri l-haqqi bi l-haqqi, wa l-hâdî ilâ sirâtika l-moustaqîm, wa ‘alâ âlihi haqqa qadrihi wa miqdârihi l-‘azîm.",
    "fr": "Ô Allah, prie sur notre maître Mouhammad, qui a ouvert ce qui était fermé, qui a clos ce qui a précédé, qui défend la vérité par la vérité et guide vers Ton droit chemin, ainsi que sur sa famille, selon sa valeur et son rang immense.",
    "en": "O Allah, send prayers upon our master Muhammad, who opened what was closed, who sealed what came before, who helps the truth by the truth and guides to Your straight path, and upon his family, as befits his worth and his great rank."
  }
}$item$::jsonb, true)
where s.key = 'templates' and jsonb_typeof(s.value) = 'array'
  and jsonb_array_length(s.value) between 1 and 11
  and not exists (
    select 1 from jsonb_array_elements(s.value) t
    where t->>'id' = 'fatihi' or t->>'title' ~* 'fati?hi|f[aâ]tih$'
  );
