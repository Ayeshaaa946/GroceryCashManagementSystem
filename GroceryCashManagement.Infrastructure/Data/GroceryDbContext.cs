
using System;
using System.Collections.Generic;
using GroceryCashManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Data;

public partial class GroceryDbContext : DbContext
{
    public GroceryDbContext(DbContextOptions<GroceryDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<CashSession> CashSessions { get; set; }

    public virtual DbSet<Category> Categories { get; set; }

    public virtual DbSet<Expense> Expenses { get; set; }

    public virtual DbSet<Inventory> Inventories { get; set; }

    public virtual DbSet<Payment> Payments { get; set; }

    public virtual DbSet<Product> Products { get; set; }

    public virtual DbSet<Purchase> Purchases { get; set; }

    public virtual DbSet<PurchaseItem> PurchaseItems { get; set; }

    public virtual DbSet<ReturnItem> ReturnItems { get; set; }

    public virtual DbSet<Role> Roles { get; set; }

    public virtual DbSet<Sale> Sales { get; set; }

    public virtual DbSet<SaleItem> SaleItems { get; set; }

    public virtual DbSet<SalesReturn> SalesReturns { get; set; }

    public virtual DbSet<StockMovement> StockMovements { get; set; }

    public virtual DbSet<Supplier> Suppliers { get; set; }

    public virtual DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<CashSession>(entity =>
        {
            entity.HasKey(e => e.SessionID).HasName("PK__CashSess__C9F492702ABC34EE");

            entity.Property(e => e.ClosingBalance).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.ExpectedCash).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.OpenedAt).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.OpeningBalance).HasColumnType("decimal(10, 2)");

            entity.HasOne(d => d.User).WithMany(p => p.CashSessions)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__CashSessi__UserI__5FB337D6");
        });

        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(e => e.CategoryID).HasName("PK__Categori__19093A2BA1E71E79");

            entity.Property(e => e.CategoryName)
                .HasMaxLength(100)
                .IsUnicode(false);
        });

        modelBuilder.Entity<Expense>(entity =>
        {
            entity.HasKey(e => e.ExpenseID).HasName("PK__Expenses__1445CFF36595CA52");

            entity.Property(e => e.Amount).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.Description)
                .HasMaxLength(200)
                .IsUnicode(false);
            entity.Property(e => e.ExpenseDate).HasDefaultValueSql("(sysdatetime())");

            entity.HasOne(d => d.Session).WithMany(p => p.Expenses)
                .HasForeignKey(d => d.SessionID)
                .HasConstraintName("FK__Expenses__Sessio__05D8E0BE");

            entity.HasOne(d => d.User).WithMany(p => p.Expenses)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Expenses__UserID__06CD04F7");
        });

        modelBuilder.Entity<Inventory>(entity =>
        {
            entity.HasKey(e => e.InventoryID).HasName("PK__Inventor__F5FDE6D3D4D5B0C5");

            entity.ToTable("Inventory");

            entity.HasIndex(e => e.ProductID, "UQ__Inventor__B40CC6ECF5CCE7E4").IsUnique();

            entity.Property(e => e.Quantity).HasColumnType("decimal(10, 3)");
            entity.Property(e => e.ReorderLevel).HasDefaultValue(5);

            entity.HasOne(d => d.Product).WithOne(p => p.Inventory)
                .HasForeignKey<Inventory>(d => d.ProductID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Inventory__Produ__5BE2A6F2");
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasKey(e => e.PaymentID).HasName("PK__Payments__9B556A58AD5366F0");

            entity.Property(e => e.Amount).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.PaymentDate).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.PaymentMethod)
                .HasMaxLength(30)
                .IsUnicode(false);

            entity.HasOne(d => d.Purchase).WithMany(p => p.Payments)
                .HasForeignKey(d => d.PurchaseID)
                .HasConstraintName("FK__Payments__Purcha__00200768");

            entity.HasOne(d => d.Return).WithMany(p => p.Payments)
                .HasForeignKey(d => d.ReturnID)
                .HasConstraintName("FK__Payments__Return__01142BA1");

            entity.HasOne(d => d.Sale).WithMany(p => p.Payments)
                .HasForeignKey(d => d.SaleID)
                .HasConstraintName("FK__Payments__SaleID__7F2BE32F");

            entity.HasOne(d => d.Session).WithMany(p => p.Payments)
                .HasForeignKey(d => d.SessionID)
                .HasConstraintName("FK__Payments__Sessio__02084FDA");
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(e => e.ProductID).HasName("PK__Products__B40CC6EDD1E2ABE0");

            entity.HasIndex(e => e.Barcode, "UQ__Products__177800D3B9CF04C6").IsUnique();

            entity.Property(e => e.Barcode)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.ProductName)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.PurchasePrice).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.SellingPrice).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.Unit)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("Piece", "DF_Products_Unit");

            entity.HasOne(d => d.Category).WithMany(p => p.Products)
                .HasForeignKey(d => d.CategoryID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Products__Catego__5629CD9C");
        });

        modelBuilder.Entity<Purchase>(entity =>
        {
            entity.HasKey(e => e.PurchaseID).HasName("PK__Purchase__6B0A6BDEB67D926C");

            entity.Property(e => e.PurchaseDate).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("Completed", "DF_Purchases_Status");
            entity.Property(e => e.TotalAmount).HasColumnType("decimal(10, 2)");

            entity.HasOne(d => d.Supplier).WithMany(p => p.Purchases)
                .HasForeignKey(d => d.SupplierID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Purchases__Suppl__6383C8BA");

            entity.HasOne(d => d.User).WithMany(p => p.Purchases)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Purchases__UserI__6477ECF3");
        });

        modelBuilder.Entity<PurchaseItem>(entity =>
        {
            entity.HasKey(e => e.PurchaseItemID).HasName("PK__Purchase__B48BB6A79733786A");

            entity.Property(e => e.Quantity).HasColumnType("decimal(10, 3)");
            entity.Property(e => e.Subtotal).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.UnitCost).HasColumnType("decimal(10, 2)");

            entity.HasOne(d => d.Product).WithMany(p => p.PurchaseItems)
                .HasForeignKey(d => d.ProductID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__PurchaseI__Produ__68487DD7");

            entity.HasOne(d => d.Purchase).WithMany(p => p.PurchaseItems)
                .HasForeignKey(d => d.PurchaseID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__PurchaseI__Purch__6754599E");
        });

        modelBuilder.Entity<ReturnItem>(entity =>
        {
            entity.HasKey(e => e.ReturnItemID).HasName("PK__ReturnIt__8D87CD1A6554A15D");

            entity.Property(e => e.Quantity).HasColumnType("decimal(10, 3)");
            entity.Property(e => e.RefundAmount).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.ReturnCondition)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("Saleable", "DF_ReturnItems_ReturnCondition");

            entity.HasOne(d => d.Product).WithMany(p => p.ReturnItems)
                .HasForeignKey(d => d.ProductID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ReturnIte__Produ__7A672E12");

            entity.HasOne(d => d.Return).WithMany(p => p.ReturnItems)
                .HasForeignKey(d => d.ReturnID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ReturnIte__Retur__787EE5A0");

            entity.HasOne(d => d.SaleItem).WithMany(p => p.ReturnItems)
                .HasForeignKey(d => d.SaleItemID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ReturnIte__SaleI__797309D9");
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasKey(e => e.RoleID).HasName("PK__Roles__8AFACE3A19468D96");

            entity.HasIndex(e => e.RoleName, "UQ__Roles__8A2B61604A46060B").IsUnique();

            entity.Property(e => e.RoleName)
                .HasMaxLength(50)
                .IsUnicode(false);
        });

        modelBuilder.Entity<Sale>(entity =>
        {
            entity.HasKey(e => e.SaleID).HasName("PK__Sales__1EE3C41F712BD80C");

            entity.Property(e => e.SaleDate).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("Completed", "DF_Sales_Status");
            entity.Property(e => e.TotalAmount).HasColumnType("decimal(10, 2)");

            entity.HasOne(d => d.Session).WithMany(p => p.Sales)
                .HasForeignKey(d => d.SessionID)
                .HasConstraintName("FK__Sales__SessionID__6D0D32F4");

            entity.HasOne(d => d.User).WithMany(p => p.Sales)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Sales__UserID__6C190EBB");
        });

        modelBuilder.Entity<SaleItem>(entity =>
        {
            entity.HasKey(e => e.SaleItemID).HasName("PK__SaleItem__C60594610A6A1867");

            entity.Property(e => e.Quantity).HasColumnType("decimal(10, 3)");
            entity.Property(e => e.Subtotal).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.UnitPrice).HasColumnType("decimal(10, 2)");

            entity.HasOne(d => d.Product).WithMany(p => p.SaleItems)
                .HasForeignKey(d => d.ProductID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__SaleItems__Produ__70DDC3D8");

            entity.HasOne(d => d.Sale).WithMany(p => p.SaleItems)
                .HasForeignKey(d => d.SaleID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__SaleItems__SaleI__6FE99F9F");
        });

        modelBuilder.Entity<SalesReturn>(entity =>
        {
            entity.HasKey(e => e.ReturnID).HasName("PK__SalesRet__F445E988112EE4DC");

            entity.Property(e => e.RefundAmount).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.ReturnDate).HasDefaultValueSql("(sysdatetime())");

            entity.HasOne(d => d.Sale).WithMany(p => p.SalesReturns)
                .HasForeignKey(d => d.SaleID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__SalesRetu__SaleI__74AE54BC");

            entity.HasOne(d => d.User).WithMany(p => p.SalesReturns)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__SalesRetu__UserI__75A278F5");
        });

        modelBuilder.Entity<StockMovement>(entity =>
        {
            entity.HasKey(e => e.MovementID).HasName("PK__StockMov__D18224664E332943");

            entity.Property(e => e.MovementDate).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.MovementType)
                .HasMaxLength(30)
                .IsUnicode(false);
            entity.Property(e => e.Quantity).HasColumnType("decimal(10, 3)");

            entity.HasOne(d => d.Product).WithMany(p => p.StockMovements)
                .HasForeignKey(d => d.ProductID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__StockMove__Produ__0A9D95DB");

            entity.HasOne(d => d.User).WithMany(p => p.StockMovements)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__StockMove__UserI__0B91BA14");
        });

        modelBuilder.Entity<Supplier>(entity =>
        {
            entity.HasKey(e => e.SupplierID).HasName("PK__Supplier__4BE666948BD50717");

            entity.Property(e => e.Address)
                .HasMaxLength(200)
                .IsUnicode(false);
            entity.Property(e => e.Phone)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.SupplierName)
                .HasMaxLength(100)
                .IsUnicode(false);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.UserID).HasName("PK__Users__1788CCACF3BE7669");

            entity.HasIndex(e => e.Username, "UQ__Users__536C85E455073ED9").IsUnique();

            entity.Property(e => e.FullName)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.PasswordHash)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.Username)
                .HasMaxLength(50)
                .IsUnicode(false);

            entity.HasOne(d => d.Role).WithMany(p => p.Users)
                .HasForeignKey(d => d.RoleID)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Users__RoleID__4E88ABD4");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
