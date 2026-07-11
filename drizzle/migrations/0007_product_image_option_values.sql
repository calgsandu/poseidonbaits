CREATE TABLE IF NOT EXISTS "product_image_option_values" (
	"id" serial PRIMARY KEY NOT NULL,
	"image_id" uuid NOT NULL,
	"option_type_id" integer NOT NULL,
	"option_value_id" integer NOT NULL,
	CONSTRAINT "product_image_option_values_image_id_option_type_id_unique" UNIQUE("image_id","option_type_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_image_option_values" ADD CONSTRAINT "product_image_option_values_image_id_product_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."product_images"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_image_option_values" ADD CONSTRAINT "product_image_option_values_option_type_id_variant_option_types_id_fk" FOREIGN KEY ("option_type_id") REFERENCES "public"."variant_option_types"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_image_option_values" ADD CONSTRAINT "product_image_option_values_option_value_id_variant_option_values_id_fk" FOREIGN KEY ("option_value_id") REFERENCES "public"."variant_option_values"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
