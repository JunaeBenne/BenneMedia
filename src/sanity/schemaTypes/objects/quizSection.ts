import { defineArrayMember, defineField, defineType } from "sanity";

/** Copy plus the embedded quiz. */
export const quizSection = defineType({
  name: "quizSection",
  title: "Quiz Section",
  type: "object",
  fields: [
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "lead",
      title: "Line Above the List",
      type: "string",
      description: 'e.g. "Are you a:"',
    }),
    defineField({
      name: "options",
      title: "List Items",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "body", title: "Paragraph", type: "text", rows: 4 }),
    defineField({
      name: "cardText",
      title: "Card Text",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "buttonLabel",
      title: "Button Label",
      type: "string",
      initialValue: "Take the Quiz",
    }),
  ],
  preview: { select: { title: "heading" } },
});
