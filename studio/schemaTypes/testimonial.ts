import { defineField, defineType } from "sanity";

export const testimonialType = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Person's Name",
      type: "string",
      description: "Full name of the client or stakeholder.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "role",
      title: "Official Role",
      type: "string",
      description: "Their official title or role (e.g., Founder, Product Lead).",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "company",
      title: "Company Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "quote",
      title: "Testimonial",
      type: "text",
      rows: 4,
      description: "A concise, authentic testimonial about the work delivered.",
      validation: (Rule) => Rule.required().max(420),
    }),
    defineField({
      name: "companyLogo",
      title: "Company Logo (where permitted)",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
          description: "Accessible description of the company logo.",
        }),
      ],
    }),
    defineField({
      name: "projectSlug",
      title: "Related Project Slug",
      type: "string",
      description: "Optional project slug to link directly to the case study (e.g., classic-ventures).",
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first.",
    }),
  ],
  preview: {
    select: {
      title: "company",
      subtitle: "name",
      media: "companyLogo",
    },
  },
});
