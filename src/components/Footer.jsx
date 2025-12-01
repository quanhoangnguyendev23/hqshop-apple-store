import React from "react";
import "../pages/style/footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-col">
          <div className="footer-logo">
            <span>HQApple</span>
          </div>
          <p className="footer-desc">
            HQApple – Chuỗi cửa hàng bán lẻ sản phẩm Apple chính hãng.  
            Cam kết uy tín – chuyên nghiệp – tận tâm.
          </p>
          <div className="social-icons">
            <a href="#"><i className="fab fa-facebook-f"></i></a>
            <a href="#"><i className="fab fa-instagram"></i></a>
            <a href="#"><i className="fab fa-tiktok"></i></a>
            <a href="#"><i className="fab fa-youtube"></i></a>
          </div>
        </div>
        <div className="footer-col">
          <h4>Chính sách</h4>
          <ul>
            <li><a href="#">Chính sách bảo hành</a></li>
            <li><a href="#">Chính sách đổi trả</a></li>
            <li><a href="#">Chính sách giao hàng</a></li>
            <li><a href="#">Chính sách thanh toán</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Hỗ trợ</h4>
          <ul>
            <li><a href="#">Hướng dẫn mua hàng</a></li>
            <li><a href="#">Kiểm tra đơn hàng</a></li>
            <li><a href="#">Liên hệ hỗ trợ</a></li>
            <li><a href="#">FAQ – Câu hỏi thường gặp</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Liên hệ</h4>
          <p><i className="fas fa-map-marker-alt"></i> 701/31a Trần Xuân Soạn, Phường Tân Hưng ,Quận 7, Tp HCM</p>
          <p><i className="fas fa-phone"></i> 0777727616</p>
          <p><i className="fas fa-envelope"></i> suanuaba113@gmail.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 HQApple. Một sản phẩm lấy cảm hứng từ TopZone.vn</p>
      </div>
    </footer>
  );
}
