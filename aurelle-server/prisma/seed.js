const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed for Aurelle Jewellery...");

  // ---------- SYNC BETTER AUTH ADMIN USER ----------
  const bcrypt = require("bcryptjs");
  const adminEmail = "aurellejewellery@gmail.com";
  const defaultPassword = "aurelle1234";

  try {
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    let user = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: adminEmail,
          name: "Aurelle Admin",
          role: "admin",
          emailVerified: true
        }
      });
    } else {
      user = await prisma.user.update({
        where: { email: adminEmail },
        data: { role: "admin", emailVerified: true }
      });
    }

    const account = await prisma.account.findFirst({
      where: { userId: user.id, providerId: "credential" }
    });

    if (!account) {
      await prisma.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: "credential",
          password: hashedPassword
        }
      });
    } else {
      await prisma.account.update({
        where: { id: account.id },
        data: { password: hashedPassword }
      });
    }
    console.log("✅ Better-Auth admin user created/synced successfully!");
  } catch (authErr) {
    console.warn("Could not sync with Better-Auth:", authErr.message);
  }

  // ---------- ADMIN ROLE & PERMISSIONS ----------
  const systemAdminRole = await prisma.adminRole.upsert({
    where: { name: "system_admin" },
    update: {},
    create: {
      name: "system_admin",
    },
  });

  // ---------- CLEANUP OLD ADMIN USERS ----------
  await prisma.adminUser.deleteMany({
    where: {
      email: {
        not: adminEmail,
      },
    },
  });

  const adminUser = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: "Aurelle Admin",
      roleId: systemAdminRole.id,
      status: "Active",
    },
    create: {
      name: "Aurelle Admin",
      email: adminEmail,
      roleId: systemAdminRole.id,
      status: "Active",
    },
  });

  // ---------- SEED PERMISSIONS (108 Permissions) ----------
  const permissionsList = [
    { module: "courier", action: "Steadfast", slug: "courier.steadfast" },
    { module: "courier", action: "pathao", slug: "courier.pathao" },
    { module: "collections", action: "view", slug: "collections.view" },
    { module: "collections", action: "delete", slug: "collections.delete" },
    { module: "collections", action: "update", slug: "collections.update" },
    { module: "collections", action: "create", slug: "collections.create" },
    {
      module: "analytics",
      action: "metapixel_view",
      slug: "analytics.metapixel_view",
    },
    {
      module: "analytics",
      action: "google_view",
      slug: "analytics.google_view",
    },
    {
      module: "role_management",
      action: "delete",
      slug: "role_management.delete",
    },
    { module: "user_role", action: "delete", slug: "user_role.delete" },
    { module: "user_role", action: "update", slug: "user_role.update" },
    { module: "user_role", action: "create", slug: "user_role.create" },
    { module: "user_role", action: "view", slug: "user_role.view" },
    {
      module: "user_permission",
      action: "delete",
      slug: "user_permission.delete",
    },
    {
      module: "user_permission",
      action: "update",
      slug: "user_permission.update",
    },
    { module: "user_permission", action: "view", slug: "user_permission.view" },
    {
      module: "user_permission",
      action: "create",
      slug: "user_permission.create",
    },
    { module: "enquiry_us", action: "details", slug: "enquiry_us.details" },
    { module: "enquiry_us", action: "delete", slug: "enquiry_us.delete" },
    {
      module: "enquiry_us",
      action: "email_reply",
      slug: "enquiry_us.email_reply",
    },
    { module: "enquiry_us", action: "view", slug: "enquiry_us.view" },
    { module: "cms", action: "delete", slug: "cms.delete" },
    { module: "cms", action: "update", slug: "cms.update" },
    { module: "cms", action: "create", slug: "cms.create" },
    { module: "cms", action: "view", slug: "cms.view" },
    {
      module: "access_management",
      action: "assign_role_permissions",
      slug: "access_management.assign_role_permissions",
    },
    {
      module: "access_management",
      action: "view",
      slug: "access_management.view",
    },
    { module: "unit", action: "view", slug: "unit.view" },
    { module: "unit", action: "create", slug: "unit.create" },
    { module: "unit", action: "update", slug: "unit.update" },
    { module: "unit", action: "delete", slug: "unit.delete" },
    {
      module: "variant_attribute",
      action: "view",
      slug: "variant_attribute.view",
    },
    {
      module: "variant_attribute",
      action: "create",
      slug: "variant_attribute.create",
    },
    {
      module: "variant_attribute",
      action: "update",
      slug: "variant_attribute.update",
    },
    {
      module: "variant_attribute",
      action: "delete",
      slug: "variant_attribute.delete",
    },
    { module: "warranty", action: "view", slug: "warranty.view" },
    { module: "warranty", action: "create", slug: "warranty.create" },
    { module: "warranty", action: "update", slug: "warranty.update" },
    { module: "warranty", action: "delete", slug: "warranty.delete" },
    {
      module: "warranty",
      action: "status_update",
      slug: "warranty.status_update",
    },
    { module: "manage_stock", action: "view", slug: "manage_stock.view" },
    { module: "manage_stock", action: "update", slug: "manage_stock.update" },
    {
      module: "stock_adjustment",
      action: "view",
      slug: "stock_adjustment.view",
    },
    {
      module: "stock_adjustment",
      action: "update_stock",
      slug: "stock_adjustment.update_stock",
    },
    { module: "order", action: "create", slug: "order.create" },
    { module: "order", action: "view", slug: "order.view" },
    { module: "order", action: "update", slug: "order.update" },
    { module: "order", action: "delete", slug: "order.delete" },
    { module: "order", action: "payment_update", slug: "order.payment_update" },
    { module: "order", action: "status_update", slug: "order.status_update" },
    { module: "order", action: "view_details", slug: "order.view_details" },
    { module: "order", action: "export_excel", slug: "order.export_excel" },
    { module: "invoice", action: "create", slug: "invoice.create" },
    { module: "invoice", action: "view", slug: "invoice.view" },
    { module: "invoice", action: "view_details", slug: "invoice.view_details" },
    { module: "invoice", action: "export_pdf", slug: "invoice.export_pdf" },
    { module: "coupon", action: "view", slug: "coupon.view" },
    { module: "coupon", action: "create", slug: "coupon.create" },
    { module: "coupon", action: "update", slug: "coupon.update" },
    { module: "coupon", action: "delete", slug: "coupon.delete" },
    { module: "coupon", action: "status_update", slug: "coupon.status_update" },
    { module: "discount", action: "view", slug: "discount.view" },
    { module: "discount", action: "create", slug: "discount.create" },
    { module: "discount", action: "update", slug: "discount.update" },
    { module: "discount", action: "delete", slug: "discount.delete" },
    {
      module: "discount",
      action: "status_update",
      slug: "discount.status_update",
    },
    { module: "bundle_product", action: "view", slug: "bundle_product.view" },
    { module: "dashboard", action: "view", slug: "dashboard.view" },
    {
      module: "bundle_product",
      action: "update",
      slug: "bundle_product.update",
    },
    {
      module: "bundle_product",
      action: "delete",
      slug: "bundle_product.delete",
    },
    {
      module: "bundle_product",
      action: "status_update",
      slug: "bundle_product.status_update",
    },
    { module: "customer", action: "view", slug: "customer.view" },
    { module: "customer", action: "create", slug: "customer.create" },
    { module: "customer", action: "update", slug: "customer.update" },
    { module: "customer", action: "delete", slug: "customer.delete" },
    {
      module: "customer",
      action: "status_update",
      slug: "customer.status_update",
    },
    {
      module: "customer",
      action: "view_details",
      slug: "customer.view_details",
    },
    {
      module: "customer",
      action: "export_excel",
      slug: "customer.export_excel",
    },
    { module: "role_management", action: "view", slug: "role_management.view" },
    {
      module: "role_management",
      action: "create",
      slug: "role_management.create",
    },
    {
      module: "role_management",
      action: "update",
      slug: "role_management.update",
    },
    {
      module: "bundle_product",
      action: "create",
      slug: "bundle_product.create",
    },
    {
      module: "dashboard",
      action: "create_admin",
      slug: "dashboard.create_admin",
    },
    { module: "product", action: "view", slug: "product.view" },
    { module: "product", action: "create", slug: "product.create" },
    { module: "product", action: "update", slug: "product.update" },
    { module: "product", action: "delete", slug: "product.delete" },
    { module: "product", action: "view_details", slug: "product.view_details" },
    { module: "product", action: "export_pdf", slug: "product.export_pdf" },
    { module: "product", action: "export_excel", slug: "product.export_excel" },
    { module: "create_product", action: "view", slug: "create_product.view" },
    { module: "main_category", action: "view", slug: "main_category.view" },
    { module: "main_category", action: "create", slug: "main_category.create" },
    { module: "main_category", action: "update", slug: "main_category.update" },
    { module: "main_category", action: "delete", slug: "main_category.delete" },
    {
      module: "main_category",
      action: "status_update",
      slug: "main_category.status_update",
    },
    { module: "category", action: "view", slug: "category.view" },
    { module: "category", action: "create", slug: "category.create" },
    { module: "category", action: "update", slug: "category.update" },
    { module: "category", action: "delete", slug: "category.delete" },
    { module: "sub_category", action: "view", slug: "sub_category.view" },
    { module: "sub_category", action: "create", slug: "sub_category.create" },
    { module: "sub_category", action: "update", slug: "sub_category.update" },
    { module: "sub_category", action: "delete", slug: "sub_category.delete" },
    { module: "brand", action: "view", slug: "brand.view" },
    { module: "brand", action: "create", slug: "brand.create" },
    { module: "brand", action: "update", slug: "brand.update" },
    { module: "brand", action: "delete", slug: "brand.delete" },
  ];

  console.log(`Seeding ${permissionsList.length} permissions...`);
  await prisma.permission.createMany({
    data: permissionsList.map((p) => ({
      module: p.module,
      action: p.action,
      slug: p.slug,
    })),
    skipDuplicates: true,
  });
  const allPermissions = await prisma.permission.findMany({
    where: { slug: { in: permissionsList.map((p) => p.slug) } },
    select: { id: true },
  });
  const createdPermissionIds = allPermissions.map((p) => p.id);
  await prisma.rolePermission.createMany({
    data: createdPermissionIds.map((permId) => ({
      roleId: systemAdminRole.id,
      permissionId: permId,
    })),
    skipDuplicates: true,
  });
  console.log(`✅ All ${createdPermissionIds.length} permissions assigned to system_admin.`);

  // ---------- MAIN CATEGORIES ----------
  const fineMainCat = await prisma.mainCategory.upsert({
    where: { code: "FINE_JEWEL" },
    update: {
      name: "Fine Jewellery",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807702/aurelle/demo/yspy9d7lvcwxubcchgxt.jpg",
      description: "Timeless handcrafted gold-plated & pearl jewellery",
      status: true,
      priority: 1,
    },
    create: {
      code: "FINE_JEWEL",
      name: "Fine Jewellery",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807702/aurelle/demo/yspy9d7lvcwxubcchgxt.jpg",
      description: "Timeless handcrafted gold-plated & pearl jewellery",
      status: true,
      priority: 1,
    },
  });

  const bridalMainCat = await prisma.mainCategory.upsert({
    where: { code: "BRIDAL_HERITAGE" },
    update: {
      name: "Bridal & Heritage",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807715/aurelle/demo/yrd7a6nsxlrulhzigvgy.jpg",
      description: "Heirloom Kundan, Polki & freshwater pearl wedding suites",
      status: true,
      priority: 2,
    },
    create: {
      code: "BRIDAL_HERITAGE",
      name: "Bridal & Heritage",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807715/aurelle/demo/yrd7a6nsxlrulhzigvgy.jpg",
      description: "Heirloom Kundan, Polki & freshwater pearl wedding suites",
      status: true,
      priority: 2,
    },
  });

  // ---------- CATEGORIES ----------
  const categorySpecs = [
    {
      code: "NECK",
      name: "Necklaces",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807597/aurelle/demo/e8ptq82bipsmzzzmsrcd.jpg",
      mainCategoryId: fineMainCat.id,
      priority: 1,
    },
    {
      code: "EAR",
      name: "Earrings",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807630/aurelle/demo/e1mtmxnkpebelk3u5ldb.jpg",
      mainCategoryId: fineMainCat.id,
      priority: 2,
    },
    {
      code: "RING",
      name: "Rings",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807644/aurelle/demo/pr9ingy8amjaylbjjndq.jpg",
      mainCategoryId: fineMainCat.id,
      priority: 3,
    },
    {
      code: "BRAC",
      name: "Bracelets & Anklets",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807656/aurelle/demo/kibq16ohiahypjnnkv5f.jpg",
      mainCategoryId: fineMainCat.id,
      priority: 4,
    },
    {
      code: "BRIDAL",
      name: "Bridal Sets",
      image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807673/aurelle/demo/a9a1a5za7j5iyxrkasyk.jpg",
      mainCategoryId: bridalMainCat.id,
      priority: 5,
    },
  ];

  const categories = {};
  for (const cat of categorySpecs) {
    categories[cat.code] = await prisma.category.upsert({
      where: { code: cat.code },
      update: {
        name: cat.name,
        image: cat.image,
        mainCategoryId: cat.mainCategoryId,
        status: true,
        priority: cat.priority,
      },
      create: {
        code: cat.code,
        name: cat.name,
        image: cat.image,
        mainCategoryId: cat.mainCategoryId,
        status: true,
        priority: cat.priority,
      },
    });
  }

  // ---------- SUBCATEGORIES ----------
  const subCategorySpecs = [
    { code: "GOLD_NECK", name: "Gold-Plated Necklaces", categoryId: categories.NECK.id, priority: 1 },
    { code: "PEARL_CHOKER", name: "Pearl & Choker Necklaces", categoryId: categories.NECK.id, priority: 2 },
    { code: "GOLD_HOOPS", name: "Gold Hoops & Sculptural", categoryId: categories.EAR.id, priority: 1 },
    { code: "PEARL_DROPS", name: "Pearl & Crystal Drops", categoryId: categories.EAR.id, priority: 2 },
    { code: "SOLITAIRE_RINGS", name: "Solitaire & Statement Rings", categoryId: categories.RING.id, priority: 1 },
    { code: "STACK_RINGS", name: "Stackable Minimalist Rings", categoryId: categories.RING.id, priority: 2 },
    { code: "BANGLES_ANKLETS", name: "Bangles, Chains & Anklets", categoryId: categories.BRAC.id, priority: 1 },
    { code: "KUNDAN_POLKI", name: "Kundan & Polki Bridal", categoryId: categories.BRIDAL.id, priority: 1 },
  ];

  const subCategories = {};
  for (const sub of subCategorySpecs) {
    subCategories[sub.code] = await prisma.subCategory.upsert({
      where: { code: sub.code },
      update: {
        name: sub.name,
        categoryId: sub.categoryId,
        status: true,
        priority: sub.priority,
      },
      create: {
        code: sub.code,
        name: sub.name,
        categoryId: sub.categoryId,
        status: true,
        priority: sub.priority,
      },
    });
  }

  // ---------- BRAND ----------
  let brand = await prisma.brand.findFirst({
    where: { name: "Aurelle" },
  });
  if (!brand) {
    brand = await prisma.brand.create({
      data: {
        name: "Aurelle",
        image: "/logo",
      },
    });
  }

  // ---------- UNIT ----------
  let unit = await prisma.unit.findFirst({
    where: { name: "Piece" },
  });
  if (!unit) {
    unit = await prisma.unit.create({
      data: {
        name: "Piece",
        shortName: "pc",
      },
    });
  }

  // ---------- VARIANT ATTRIBUTES ----------
  let variantAttr = await prisma.variantAttributes.findFirst({
    where: { variant: "Finish" },
  });
  if (!variantAttr) {
    variantAttr = await prisma.variantAttributes.create({
      data: {
        variant: "Finish",
        values: ["24K Gold-Plated", "Rose Gold", "Sterling Silver"],
      },
    });
  }

  // ---------- WARRANTY ----------
  let warranty = await prisma.warranty.findFirst({
    where: { name: "6 Months Polish & Tarnish Warranty" },
  });
  if (!warranty) {
    warranty = await prisma.warranty.create({
      data: {
        name: "6 Months Polish & Tarnish Warranty",
        duration: 6,
        period: "Months",
        description: "Covers polish and tarnish protection for 6 months",
        status: true,
      },
    });
  }

  // ---------- DEMO JEWELLERY PRODUCTS ----------
  const productSpecs = [
    {
      slug: "aurelle-signature-gold-necklace",
      sku: "AUR-NCK-001",
      productName: "Aurelle Signature Floral Solitaire Necklace",
      subCategoryId: subCategories.GOLD_NECK.id,
      price: 1850.0,
      regularPrice: 2250.0,
      costPrice: 1050.0,
      quantity: 32,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807597/aurelle/demo/e8ptq82bipsmzzzmsrcd.jpg",
      ],
      description:
        "<p>Handcrafted <strong>18K gold-plated</strong> floral solitaire pendant on an ultra-fine Singapore link chain. Hypoallergenic, tarnish-resistant, and designed for effortless everyday luxury.</p>",
    },
    {
      slug: "aurelle-baroque-pearl-choker",
      sku: "AUR-NCK-002",
      productName: "Baroque Freshwater Pearl & Gold Choker",
      subCategoryId: subCategories.PEARL_CHOKER.id,
      price: 2450.0,
      regularPrice: 2950.0,
      costPrice: 1400.0,
      quantity: 20,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807607/aurelle/demo/o93v77hr2wamwlhrmvve.jpg",
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807747/aurelle/demo/cntrkt7uehojsvdus6vi.jpg",
      ],
      description:
        "<p>Double-layered choker pairing organic baroque freshwater pearls with a gleaming <strong>24K gold-plated paperclip chain</strong>. Perfect as a standalone statement or layered look.</p>",
    },
    {
      slug: "aurelle-champagne-zircon-pendant",
      sku: "AUR-NCK-003",
      productName: "Champagne Emerald-Cut Zircon Pendant",
      subCategoryId: subCategories.GOLD_NECK.id,
      price: 1950.0,
      regularPrice: 2400.0,
      costPrice: 1120.0,
      quantity: 28,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807619/aurelle/demo/qiameyhkwjmqps9s1lgi.jpg",
      ],
      description:
        "<p>Faceted emerald-cut champagne cubic zirconia suspended from a delicate 18K gold vermeil box chain, delivering refined radiance from morning to gala evening.</p>",
    },
    {
      slug: "aurelle-sculptural-twisted-hoops",
      sku: "AUR-EAR-001",
      productName: "Sculptural Twisted 18K Gold Hoops",
      subCategoryId: subCategories.GOLD_HOOPS.id,
      price: 1350.0,
      regularPrice: 1650.0,
      costPrice: 750.0,
      quantity: 45,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807630/aurelle/demo/e1mtmxnkpebelk3u5ldb.jpg",
      ],
      description:
        "<p>Lightweight hollow-core twisted architectural hoops finished in mirror-polished <strong>18K yellow gold</strong> plating with secure click-top clasps.</p>",
    },
    {
      slug: "aurelle-pearl-crystal-drop-studs",
      sku: "AUR-EAR-002",
      productName: "Celeste Pearl & Crystal Drop Studs",
      subCategoryId: subCategories.PEARL_DROPS.id,
      price: 1490.0,
      regularPrice: 1850.0,
      costPrice: 840.0,
      quantity: 35,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807637/aurelle/demo/qrghtuac56q9mxobi4c1.jpg",
      ],
      description:
        "<p>Lustrous teardrop freshwater pearls crowned by precision-cut marquise champagne crystals. Featherlight for all-day festive and bridal wear.</p>",
    },
    {
      slug: "aurelle-champagne-moissanite-ring",
      sku: "AUR-RNG-001",
      productName: "Solstice Oval Moissanite Solitaire Ring",
      subCategoryId: subCategories.SOLITAIRE_RINGS.id,
      price: 2650.0,
      regularPrice: 3200.0,
      costPrice: 1500.0,
      quantity: 18,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807644/aurelle/demo/pr9ingy8amjaylbjjndq.jpg",
      ],
      description:
        "<p>Signature 2-carat equivalent oval-cut champagne moissanite set in a sleek 4-prong cathedral gallery with waterproof <strong>18K gold vermeil</strong> band.</p>",
    },
    {
      slug: "aurelle-trio-baguette-stack-rings",
      sku: "AUR-RNG-002",
      productName: "Aurelle Trio Baguette Stackable Rings",
      subCategoryId: subCategories.STACK_RINGS.id,
      price: 1750.0,
      regularPrice: 2100.0,
      costPrice: 980.0,
      quantity: 30,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807651/aurelle/demo/ijzsj16wrqqwdnj6hgiv.jpg",
      ],
      description:
        "<p>A versatile three-ring curated set featuring bezel-set baguette stones and sleek knife-edge bands that stack harmoniously or shine individually.</p>",
    },
    {
      slug: "aurelle-hinge-bangle-tennis-duo",
      sku: "AUR-BRC-001",
      productName: "Luxe Hinge Bangle & Tennis Bracelet Duo",
      subCategoryId: subCategories.BANGLES_ANKLETS.id,
      price: 2850.0,
      regularPrice: 3450.0,
      costPrice: 1650.0,
      quantity: 22,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807656/aurelle/demo/kibq16ohiahypjnnkv5f.jpg",
      ],
      description:
        "<p>Designed to stack effortlessly—paired 18K gold oval hinge cuff bangle alongside a high-sparkle micro-pavé crystal tennis bracelet.</p>",
    },
    {
      slug: "aurelle-clover-motif-bracelet",
      sku: "AUR-BRC-002",
      productName: "Vier Clover 24K Gold Chain Bracelet",
      subCategoryId: subCategories.BANGLES_ANKLETS.id,
      price: 1550.0,
      regularPrice: 1900.0,
      costPrice: 890.0,
      quantity: 40,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807661/aurelle/demo/swbp5fj424fyo9ok2stj.jpg",
      ],
      description:
        "<p>Lucky four-petal clover stations linked along an adjustable 24K gold-plated trace chain. Tarnish-free PVD vacuum finish.</p>",
    },
    {
      slug: "aurelle-pearl-drop-charm-anklet",
      sku: "AUR-ANK-001",
      productName: "Riviera Pearl-Drop Layered Gold Anklet",
      subCategoryId: subCategories.BANGLES_ANKLETS.id,
      price: 1150.0,
      regularPrice: 1450.0,
      costPrice: 620.0,
      quantity: 36,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807686/aurelle/demo/nnpsbkt0rdftynqarf2u.jpg",
      ],
      description:
        "<p>Dual-strand dainty 18K gold box & satellite chain anklet dotted with genuine mother-of-pearl drops—water-safe for vacations and daily styling.</p>",
    },
    {
      slug: "aurelle-royal-polki-bridal-set",
      sku: "AUR-BRD-001",
      productName: "Maharani Polki Pearl Tikka & Chandbali Set",
      subCategoryId: subCategories.KUNDAN_POLKI.id,
      price: 5900.0,
      regularPrice: 6850.0,
      costPrice: 3600.0,
      quantity: 12,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807673/aurelle/demo/a9a1a5za7j5iyxrkasyk.jpg",
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807715/aurelle/demo/yrd7a6nsxlrulhzigvgy.jpg",
      ],
      description:
        "<p>Artisanal bridal Polki kundan chandbali earrings and matching maang tikka embellished with clusters of seed pearls and 24K heirloom antique gold plating.</p>",
    },
    {
      slug: "aurelle-lumiere-pearl-bridal-suite",
      sku: "AUR-BRD-002",
      productName: "Lumière 4-Piece Pearl Bridal Jewellery Suite",
      subCategoryId: subCategories.KUNDAN_POLKI.id,
      price: 4650.0,
      regularPrice: 5400.0,
      costPrice: 2800.0,
      quantity: 15,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807745/aurelle/demo/syemj7c6ccgwugif6e2k.jpg",
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807748/aurelle/demo/dywkwdfrvzfnop32n8rr.jpg",
      ],
      description:
        "<p>Complete luxury pearl suite featuring a sculpted necklace, matching earrings, cuff bracelet, and solitaire ring—crafted for nikah, reception, and luxury gifting.</p>",
    },
    {
      slug: "aurelle-heritage-gemstone-suite",
      sku: "AUR-BRD-003",
      productName: "Noor Heritage Gemstone & Pearl Necklace Set",
      subCategoryId: subCategories.KUNDAN_POLKI.id,
      price: 6450.0,
      regularPrice: 7500.0,
      costPrice: 3900.0,
      quantity: 10,
      images: [
        "https://res.cloudinary.com/cedieds4/image/upload/v1795807746/aurelle/demo/jbpfdnde23zwkaxlw3xw.jpg",
      ],
      description:
        "<p>Opulent royal heritage collar necklace and matching chandelier drops adorned with hand-set cabochon stones and pearl tassels.</p>",
    },
  ];

  const seededProducts = {};
  for (const item of productSpecs) {
    seededProducts[item.slug] = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        sku: item.sku,
        productName: item.productName,
        subCategoryId: item.subCategoryId,
        brandId: brand.id,
        unitId: unit.id,
        warrantyId: warranty.id,
        variantAttributesId: variantAttr.id,
        price: item.price,
        regularPrice: item.regularPrice,
        costPrice: item.costPrice,
        quantity: item.quantity,
        images: item.images,
        description: item.description,
        status: true,
        stockStatus: "IN_STOCK",
        insideDhakaDeliveryCharge: 80.0,
        outsideDhakaDeliveryCharge: 150.0,
      },
      create: {
        slug: item.slug,
        sku: item.sku,
        productName: item.productName,
        sellingType: "Retail",
        subCategoryId: item.subCategoryId,
        brandId: brand.id,
        unitId: unit.id,
        warrantyId: warranty.id,
        variantAttributesId: variantAttr.id,
        price: item.price,
        regularPrice: item.regularPrice,
        costPrice: item.costPrice,
        quantity: item.quantity,
        stockStatus: "IN_STOCK",
        images: item.images,
        description: item.description,
        taxType: "VAT",
        tax: 0,
        status: true,
        insideDhakaDeliveryCharge: 80.0,
        outsideDhakaDeliveryCharge: 150.0,
      },
    });
  }

  // ---------- COLLECTIONS & COLLECTION PRODUCTS ----------
  const collectionSpecs = [
    {
      name: "Signature Gold Edit",
      slug: "signature-gold-edit",
      priority: 1,
      productSlugs: [
        "aurelle-signature-gold-necklace",
        "aurelle-champagne-zircon-pendant",
        "aurelle-sculptural-twisted-hoops",
        "aurelle-hinge-bangle-tennis-duo",
        "aurelle-clover-motif-bracelet",
      ],
    },
    {
      name: "Bridal & Festive Royale",
      slug: "bridal-festive-royale",
      priority: 2,
      productSlugs: [
        "aurelle-royal-polki-bridal-set",
        "aurelle-lumiere-pearl-bridal-suite",
        "aurelle-heritage-gemstone-suite",
        "aurelle-baroque-pearl-choker",
      ],
    },
    {
      name: "Everyday Pearl & Solitaire",
      slug: "everyday-pearl-solitaire",
      priority: 3,
      productSlugs: [
        "aurelle-pearl-crystal-drop-studs",
        "aurelle-champagne-moissanite-ring",
        "aurelle-trio-baguette-stack-rings",
        "aurelle-pearl-drop-charm-anklet",
      ],
    },
  ];

  for (const colSpec of collectionSpecs) {
    const col = await prisma.collection.upsert({
      where: { slug: colSpec.slug },
      update: {
        name: colSpec.name,
        status: true,
        priority: colSpec.priority,
      },
      create: {
        name: colSpec.name,
        slug: colSpec.slug,
        status: true,
        priority: colSpec.priority,
      },
    });

    for (const pSlug of colSpec.productSlugs) {
      const prod = seededProducts[pSlug];
      if (prod) {
        await prisma.productCollection.upsert({
          where: {
            productId_collectionId: {
              productId: prod.id,
              collectionId: col.id,
            },
          },
          update: {},
          create: {
            productId: prod.id,
            collectionId: col.id,
          },
        });
      }
    }
  }

  // ---------- BENTO IMAGE GALLERY (5 Cards) ----------
  const bentoCount = await prisma.bentoImageCard.count();
  if (bentoCount === 0) {
    await prisma.bentoImageCard.createMany({
      data: [
        {
          title: "Signature Gold Collectibles",
          sub_title: "Handcrafted 18K & 24K gold-plated pieces for timeless radiance",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807702/aurelle/demo/yspy9d7lvcwxubcchgxt.jpg",
          link: "/collections/signature-gold-edit",
          category: "SIGNATURE EDIT",
          priority: 1,
        },
        {
          title: "Royal Bridal & Polki Sets",
          sub_title: "Heirloom-inspired Kundan & pearl sets crafted for weddings",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807715/aurelle/demo/yrd7a6nsxlrulhzigvgy.jpg",
          link: "/collections/bridal-festive-royale",
          category: "BRIDAL ATELIER",
          priority: 2,
        },
        {
          title: "Luminous Freshwater Pearls",
          sub_title: "Delicate pearl chokers and ethereal drop earrings",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807747/aurelle/demo/cntrkt7uehojsvdus6vi.jpg",
          link: "/collections/everyday-pearl-solitaire",
          category: "PEARL ALLURE",
          priority: 3,
        },
        {
          title: "Stackable Bangles & Rings",
          sub_title: "Effortless layering bracelets and solitaire accents",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807656/aurelle/demo/kibq16ohiahypjnnkv5f.jpg",
          link: "/product?category=Bracelets%20%26%20Anklets",
          category: "DAILY LUXE",
          priority: 4,
        },
        {
          title: "Luxury Gift Suites",
          sub_title: "Presented in keepsake boxes ready for gifting",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807748/aurelle/demo/dywkwdfrvzfnop32n8rr.jpg",
          link: "/collections/bridal-festive-royale",
          category: "GIFTING",
          priority: 5,
        },
      ],
    });
  }

  // ---------- MID BANNERS (2 Banners) ----------
  const midBannerCount = await prisma.midBanner.count();
  if (midBannerCount === 0) {
    await prisma.midBanner.createMany({
      data: [
        {
          category: "EVERYDAY RADIANCE",
          title: "Tarnish-Resistant 18K Gold Vermeil",
          sub_title: "Water-friendly necklaces, sculptural hoops & stackable rings built for effortless daily wear.",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807702/aurelle/demo/yspy9d7lvcwxubcchgxt.jpg",
          link: "/collections/signature-gold-edit",
        },
        {
          category: "BRIDAL & FESTIVE EDIT",
          title: "Timeless Bridal Craftsmanship",
          sub_title: "Discover handcrafted Kundan, Polki & freshwater pearl suites finished in radiant 24K gold plating.",
          image: "https://res.cloudinary.com/cedieds4/image/upload/v1795807749/aurelle/demo/p9pnyhrbhg0nhaweu9hk.jpg",
          link: "/collections/bridal-festive-royale",
        },
      ],
    });
  }

  // ---------- CUSTOMER ----------
  const customer = await prisma.customer.upsert({
    where: { customerCode: "CUST001" },
    update: {},
    create: {
      customerCode: "CUST001",
      fullName: "Siyan Ahmed",
      email: "siyan@example.com",
      phone: "01700000000",
      status: true,
    },
  });

  // ---------- CUSTOMER ADDRESS ----------
  let address = await prisma.customerAddress.findFirst({
    where: { customerId: customer.id },
  });
  if (!address) {
    address = await prisma.customerAddress.create({
      data: {
        customerId: customer.id,
        recipientName: "Siyan Ahmed",
        phoneNumber: "01700000000",
        address: "Dhaka, Bangladesh",
        upazila: "Gulshan",
        district: "Dhaka",
        division: "Dhaka",
        city: "Dhaka",
        country: "Bangladesh",
        isDefault: true,
      },
    });
  }

  // ---------- DEFAULT ACCOUNT HEADS ----------
  const defaultHeads = [
    {
      code: "AH-INC-001",
      title: "Direct Product Sales",
      type: "INCOME",
      description: "Revenue from aurelle orders",
      isSystem: true,
    },
    {
      code: "AH-INC-002",
      title: "Delivery / Shipping Charges Collected",
      type: "INCOME",
      description: "Delivery fees collected",
      isSystem: true,
    },
    {
      code: "AH-EXP-001",
      title: "Digital Marketing & Ads",
      type: "EXPENSE",
      description: "Facebook and Google ads",
      isSystem: true,
    },
    {
      code: "AH-EXP-002",
      title: "Courier Delivery Charges",
      type: "EXPENSE",
      description: "Steadfast and Pathao shipping fees",
      isSystem: true,
    },
    {
      code: "AH-EXP-003",
      title: "Packaging & Supplies",
      type: "EXPENSE",
      description: "Boxes, tape, flyers",
      isSystem: true,
    },
    {
      code: "AH-EXP-004",
      title: "Office Rent & Warehouse",
      type: "EXPENSE",
      description: "Office rental",
      isSystem: false,
    },
  ];

  for (const head of defaultHeads) {
    const existingHead = await prisma.accountHead.findFirst({
      where: {
        OR: [
          { title: { equals: head.title, mode: "insensitive" } },
          { code: head.code },
        ],
      },
    });
    if (!existingHead) {
      await prisma.accountHead.create({ data: head });
    }
  }

  
  // ---------- DEFAULT STORE SETTINGS ----------
  await prisma.storeSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteTitle: "Aurelle Jewellery",
      logo: "/logo",
      footerLogo: "/logo",
      favicon: "/logo",
      navbarLogoBg: false,
      footerLogoBg: false,
      primaryColor: "#9C712B",
      secondaryColor: "#2D2216",
      checkDuplicateOrder: true,
      duplicateOrderWindowHours: 24,
      gtmId: "",
      pixelId: "",
      pixelTestEventCode: ""
    }
  });

  // ---------- DEFAULT CONTACT DETAILS ----------
  const existingContact = await prisma.contactUs.findFirst();
  if (!existingContact) {
    await prisma.contactUs.create({
      data: {
        title: "Aurelle Jewellery",
        image: "/logo",
        address: "Dhaka, Bangladesh",
        google_map: "",
        phone_number: "+880 1700-000000",
        primary_email: "aurellejewellery@gmail.com",
        description: "Aurelle Jewellery — Elegance That Lasts. Fine gold-plated, pearl, and handcrafted jewellery in Bangladesh.",
        facebook: "",
        linkedIn: "",
        youtube: "",
        instagram: "",
        twitter: ""
      }
    });
  }

  // ---------- DEFAULT HERO SLIDER ----------
  const existingHeroSlider = await prisma.heroSlider.findFirst();
  if (!existingHeroSlider) {
    await prisma.heroSlider.create({
      data: {
        badge: "ELEGANCE THAT LASTS",
        title: "%",
        sub_title: "",
        image: "/aurelle-banner.jpg",
        link: "/product"
      }
    });
  }

  console.log("✅ Seed completed successfully for Aurelle Jewellery.");
  console.table({
    AdminUser: adminUser.email,
    MainCategories: 2,
    Categories: Object.keys(categories).length,
    SubCategories: Object.keys(subCategories).length,
    Products: Object.keys(seededProducts).length,
    Collections: collectionSpecs.length,
    BentoCards: await prisma.bentoImageCard.count(),
    MidBanners: await prisma.midBanner.count(),
    Customer: customer.fullName,
  });
}

// Execute
main()
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
