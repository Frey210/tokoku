-- Run after seed.sql when setting up this storefront for the first time.
update public.store_settings
set store_name = 'Rumah Madu Mae-Q',
    tagline = 'Madu hutan asli dari toko kami di Makassar',
    whatsapp_number = '6281242351137',
    address = 'Citra Sudiang Estate Blok E1 No. 13, Jl. Sudiang Raya, Pai, Biringkanaya, Makassar, Sulawesi Selatan 90242',
    business_hours = '',
    announcement_text = 'Pengiriman madu ke seluruh Indonesia.',
    announcement_active = true,
    social_links = social_links || jsonb_build_object(
      'instagram', 'https://www.instagram.com/rumahmadu_maeq/',
      'maps_url', 'https://maps.app.goo.gl/DSAX7EqHy2J2z33b6'
    ),
    hero_config = hero_config || jsonb_build_object(
      'badge', 'Rumah Madu Mae-Q',
      'title', 'Madu hutan asli, dari toko kami di Makassar',
      'subtitle', 'Pesan lewat WhatsApp. Kami melayani pengiriman ke seluruh Indonesia.',
      'cta_primary_text', 'Lihat Katalog',
      'cta_secondary_text', 'Hubungi via WhatsApp'
    ),
    highlights_config = jsonb_set(highlights_config, '{show_highlights}', 'false'),
    checkout_config = checkout_config || jsonb_build_object(
      'wa_greeting', 'Halo Rumah Madu Mae-Q, saya ingin memesan:',
      'payment_accounts', '[]'::jsonb
    )
where id = 1;
