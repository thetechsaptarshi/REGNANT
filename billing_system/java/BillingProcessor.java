import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class BillingProcessor {
    public static void main(String[] args) throws IOException {
        Path file = Path.of("billing_system/data/orders.json");
        String content = Files.readString(file);

        String customerName = extractString(content, "customerName");
        String email = extractString(content, "email");
        String orderNumber = extractString(content, "orderNumber");

        List<String[]> items = new ArrayList<>();
        Pattern pattern = Pattern.compile("\"name\":\s*\"([^\"]+)\",\s*\"quantity\":\s*(\\d+),\s*\"price\":\s*(\\d+(?:\\.\\d+)?)");
        Matcher matcher = pattern.matcher(content);
        while (matcher.find()) {
            items.add(new String[]{matcher.group(1), matcher.group(2), matcher.group(3)});
        }

        double total = 0.0;
        for (String[] item : items) {
            int quantity = Integer.parseInt(item[1]);
            double price = Double.parseDouble(item[2]);
            total += quantity * price;
        }

        System.out.println("=== Regnant Motors Invoice ===");
        System.out.println("Invoice Number: " + orderNumber);
        System.out.println("Customer: " + customerName);
        System.out.println("Email: " + email);
        System.out.println("Items:");
        for (String[] item : items) {
            int quantity = Integer.parseInt(item[1]);
            double price = Double.parseDouble(item[2]);
            System.out.printf(" - %s x%d @ %.2f%n", item[0], quantity, price);
        }
        System.out.printf("Total Due: %.2f%n", total);
    }

    private static String extractString(String content, String key) {
        Pattern pattern = Pattern.compile("\\\"" + key + "\\\":\\s*\\\"([^\\\"]+)\\\"");
        Matcher matcher = pattern.matcher(content);
        return matcher.find() ? matcher.group(1) : "N/A";
    }
}
