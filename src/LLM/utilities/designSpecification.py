import json

def classic_design_specification(topic):
    design_specification = {
        "design_specification": {
            "document_goal": f"Create a refined, minimal design for a document about {topic}, emphasizing a calm and balanced aesthetic.",
            "style_direction": "clean_minimal",
            "mood": "calm",
            "pdf_mode": {
                "page_size": "A4",
                "orientation": "portrait",
                "print_safe": True,
                "avoid_page_cutting": True,
                "one_section_per_page": True,
                "page_break_rule": "always"
            },
            "color_palette": {
                "background": "#F6F7F9",
                "surface": "#FFFFFF",
                "surface_alt": "#EEF1F4",
                "primary": "#1F2937",
                "secondary": "#6B7280",
                "accent": "#6D8CFF",
                "text_primary": "#111827",
                "text_secondary": "#6B7280",
                "border": "#E5E7EB",
                "shadow": "#D1D5DB"
            },
            "typography": {
                "heading_font": "Manrope",
                "body_font": "Inter",
                "font_import_strategy": "Import Manrope and Inter from Google Fonts.",
                "h1_style": "Use Manrope, 34pt to 42pt, color #1F2937.",
                "body_text_style": "Use Inter, 11pt, color #111827, readable line-height.",
                "text_hierarchy": "Clear hierarchy with headings and body text."
            },
            "layout_strategy": {
                "overall_layout": "Soft editorial A4 composition with refined grid layout.",
                "page_layout": "Clean grid layout with ample whitespace.",
                "content_card_layout": "Simple card layout with smooth rounded edges and very light shadows.",
                "image_layout": "Large rounded image frames occupying around 35-42% of the page height.",
                "spacing_strategy": "Airy margins and generous spacing between elements.",
                "visual_balance": "Balanced aesthetic with a focus on simplicity and elegance."
            },
            "selector_instructions": {
                "html": "Use background #F6F7F9, remove default margin, set Inter as body font.",
                "body": "Use vertical print document flow.",
                ".page": "Set width: 210mm, height: 297mm, padding: 20mm, background #F6F7F9, page-break-after: always, break-inside: avoid, overflow: hidden, box-sizing: border-box.",
                ".page-shell": "Use as main internal layout container with refined grid layout.",
                ".content-card": "Create a simple card layout with smooth rounded edges and very light shadows.",
                ".body-text": "Use Inter, 11pt, color #111827, readable line-height.",
                ".image-card": "Create a large rounded image frame with overflow hidden and thin border.",
                "img": "Use object-fit: cover, max-width: 100%, height: auto.",
                "h1": "Use Manrope, 34pt to 42pt, color #1F2937."
            },
            "visual_details": {
                "border_radius": "5pt",
                "shadow_style": "0 4pt 12pt rgba(31, 45, 55, 0.06)",
                "border_style": "thin #E5E7EB",
                "background_effects": "Subtle soft neutral accents.",
                "decorative_elements": "Smooth rounded edges.",
                "image_treatment": "Large rounded frames with thin borders."
            },
            "css_constraints": {
                "must_use_existing_html_only": True,
                "must_not_create_new_classes": True,
                "must_not_change_text": True,
                "must_not_use_javascript": True,
                "must_be_pdf_safe": True,
                "overflow_policy": "hidden"
            }
        }
    }

    return json.dumps(design_specification, ensure_ascii=False, indent=2)