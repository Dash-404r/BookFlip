import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { getBooks } from "./bookService";
import { createOrder } from "./orderService";
import { Book, CartItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const getBookListTool: FunctionDeclaration = {
  name: "get_book_list",
  description: "Lấy danh sách các cuốn sách đang có trong cửa hàng bao gồm tiêu đề, tác giả, giá và mô tả.",
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const placeOrderTool: FunctionDeclaration = {
  name: "place_order",
  description: "Đặt hàng trực tiếp cho khách hàng. Cần có danh sách các cuốn sách (ID và số lượng) và thông tin giao hàng.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      items: {
        type: Type.ARRAY,
        description: "Danh sách các mặt hàng cần đặt",
        items: {
          type: Type.OBJECT,
          properties: {
            bookId: { type: Type.STRING, description: "ID của cuốn sách" },
            quantity: { type: Type.NUMBER, description: "Số lượng" },
          },
          required: ["bookId", "quantity"],
        },
      },
      shippingInfo: {
        type: Type.OBJECT,
        description: "Thông tin giao hàng",
        properties: {
          fullName: { type: Type.STRING, description: "Họ tên người nhận" },
          address: { type: Type.STRING, description: "Địa chỉ giao hàng" },
          city: { type: Type.STRING, description: "Thành phố" },
          phone: { type: Type.STRING, description: "Số điện thoại" },
        },
        required: ["fullName", "address", "city", "phone"],
      },
      paymentMethod: {
        type: Type.STRING,
        description: "Phương thức thanh toán: 'cod' hoặc 'momo'",
        enum: ["cod", "momo"],
      },
    },
    required: ["items", "shippingInfo", "paymentMethod"],
  },
};

export const chatWithGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[],
  userId?: string
) => {
  try {
    const model = "gemini-3-flash-preview";
    
    const systemInstruction = `Bạn là trợ lý ảo tư vấn sách của cửa hàng BookFlip. 
Nhiệm vụ của bạn là:
1. Tư vấn sách cho khách hàng dựa trên sở thích hoặc yêu cầu của họ.
2. Cung cấp thông tin về giá cả và mô tả sách.
3. Hỗ trợ khách hàng đặt hàng (booking) trực tiếp qua chat.

Khi khách hàng muốn đặt hàng:
- Nếu họ chưa cung cấp đủ thông tin (sách nào, số lượng, địa chỉ, số điện thoại), hãy hỏi họ một cách lịch sự.
- Khi đã đủ thông tin, hãy sử dụng công cụ 'place_order' để tạo đơn hàng.
- Luôn xác nhận lại tổng tiền và các mặt hàng trước khi đặt.

Danh sách sách hiện có sẽ được cung cấp qua công cụ 'get_book_list'. Hãy luôn gọi công cụ này nếu bạn chưa biết danh sách sách mới nhất.`;

    const response = await ai.models.generateContent({
      model,
      contents: [...history, { role: "user", parts: [{ text: message }] }],
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: [getBookListTool, placeOrderTool] }],
      },
    });

    const functionCalls = response.functionCalls;
    
    if (functionCalls) {
      const toolResults: any[] = [];
      
      for (const call of functionCalls) {
        if (call.name === "get_book_list") {
          const books = await getBooks();
          toolResults.push({
            callId: call.id,
            output: { books },
          });
        } else if (call.name === "place_order") {
          if (!userId) {
            toolResults.push({
              callId: call.id,
              output: { error: "Vui lòng đăng nhập để đặt hàng." },
            });
            continue;
          }

          const { items, shippingInfo, paymentMethod } = call.args as any;
          const allBooks = await getBooks();
          
          const orderItems: CartItem[] = items.map((item: any) => {
            const book = allBooks.find(b => b.id === item.bookId);
            if (!book) throw new Error(`Không tìm thấy sách với ID: ${item.bookId}`);
            return { ...book, quantity: item.quantity };
          });

          const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

          try {
            const orderId = await createOrder({
              userId,
              items: orderItems,
              totalAmount,
              status: "pending",
              paymentMethod,
              paymentStatus: "pending",
              shippingAddress: shippingInfo,
              createdAt: Date.now(),
            });
            
            toolResults.push({
              callId: call.id,
              output: { success: true, orderId, message: "Đơn hàng đã được tạo thành công!" },
            });
          } catch (err) {
            toolResults.push({
              callId: call.id,
              output: { success: false, error: "Không thể tạo đơn hàng. Vui lòng thử lại." },
            });
          }
        }
      }

      // Send tool results back to Gemini
      const secondResponse = await ai.models.generateContent({
        model,
        contents: [
          ...history,
          { role: "user", parts: [{ text: message }] },
          { role: "model", parts: response.candidates[0].content.parts },
          { role: "user", parts: toolResults.map(res => ({
            functionResponse: {
              name: functionCalls.find(c => c.id === res.callId)?.name!,
              response: res.output
            }
          }))}
        ],
        config: { systemInstruction },
      });

      return secondResponse.text;
    }

    return response.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Xin lỗi, tôi đang gặp một chút trục trặc kỹ thuật. Bạn vui lòng thử lại sau nhé!";
  }
};
