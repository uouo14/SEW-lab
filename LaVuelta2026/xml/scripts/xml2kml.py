import xml.etree.ElementTree as ET
from sys import argv

NAMESPACE = "http://www.uniovi.es"

def getNameSpaceName(name : str) -> str:
    return "{" + NAMESPACE + "}" + name

class Converter():
    def __init__(self, path : str):
        self.filePath = path
        self.root = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.root, 'Document')
    
    def pointToKML(self, point : ET.Element, color = "#ff9E8E00") -> ET.SubElement:
        placeMark = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(placeMark, 'name').text = (point.text or "Unnamed")
        style = ET.SubElement(placeMark, 'Style')
        pointStyle = ET.SubElement(style, 'IconStyle')
        ET.SubElement(pointStyle, 'color').text = color
        
        newPoint = ET.SubElement(placeMark, 'Point')
        ET.SubElement(newPoint, 'coordinates').text = '{},{},{}'.format(point.get("longitude"), point.get("latitude"), point.get("altitude"))
        ET.SubElement(newPoint, 'altitudeMode').text = "relativeToGround"
        return placeMark

    def milestoneToKML(self, milestone : ET.Element):
        milestoneType = milestone.get("type")
        color = "#ff0b8000"
        if milestoneType == "sprint":
            color = "#ff0e008f"
        placeMark = self.pointToKML(milestone.find(getNameSpaceName("point")), color)
        ET.SubElement(placeMark, 'description').text = milestoneType
        
    def createPath(self):
        tree = ET.parse(self.filePath)
        
        allPoints = tree.findall(f".//{getNameSpaceName('route')}//{getNameSpaceName('point')}")
        
        coords = ""
        
        for point in allPoints:
            coords += '{},{},{}\n'.format(point.get("longitude"), point.get("latitude"), point.get("altitude"))
        
        ET.SubElement(self.doc,'name').text = "Route"
        placeMark = ET.SubElement(self.doc, 'Placemark')
        lineString = ET.SubElement(placeMark, 'LineString')
        ET.SubElement(lineString, 'extrude').text = "1"
        ET.SubElement(lineString, 'tessellation').text = "1"
        ET.SubElement(lineString, 'coordinates').text = coords
        ET.SubElement(lineString, 'altitudeMode').text = "relativeToGround"

        style = ET.SubElement(placeMark, 'Style')
        lineStyle = ET.SubElement(style, 'LineStyle')
        ET.SubElement (lineStyle, 'color').text = "#ff000000"
        ET.SubElement (lineStyle, 'width').text = "5"
    
    def changeName(self, element : ET.Element, newName : str):
        element.find("name").text = newName
    
    def createPoints(self):
        tree = ET.parse(self.filePath)

        startPoint = tree.find(f".//{getNameSpaceName('start-point')}")
        endPoint = tree.find(f".//{getNameSpaceName('end-point')}")
        normalPoints = tree.findall(f".//{getNameSpaceName('route')}/{getNameSpaceName('point')}")
        milestones = tree.findall(f".//{getNameSpaceName('route')}/{getNameSpaceName('milestone')}")
        
        for point in normalPoints:
            self.pointToKML(point)
        
        for milestone in milestones:
            self.milestoneToKML(milestone)
        
        self.changeName(self.pointToKML(startPoint.find(getNameSpaceName('point')), "#ff0000ff"), startPoint.text)
        self.changeName(self.pointToKML(endPoint.find(getNameSpaceName('point')), "#ff0000ff"), endPoint.text)
        
        
    def save(self, name : str):
        tree = ET.ElementTree(self.root)
        ET.indent(tree)
        tree.write(name, encoding='utf-8', xml_declaration=True)

def convertFile(path : str):
    converter = Converter(path)
    
    converter.createPoints()
    converter.createPath()
    
    converter.save("result.kml")

if __name__ == "__main__":
    if len(argv) != 2:
        print("Wrong use!\nCorrect use is: py xml2kml.py [origin path]")
        exit()
    
    convertFile(argv[1])

    
    